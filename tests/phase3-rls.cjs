// Run with @electric-sql/pglite on NODE_PATH. Only an in-memory database is used.
const { PGlite } = require('@electric-sql/pglite')
const fs = require('node:fs')
const path = require('node:path')
const migrations = path.join(__dirname, '../supabase/migrations')
const uid = n => 'a0000000-0000-0000-0000-00000000000' + n
const db = new PGlite()

async function test() {
  await db.exec(`
    create role authenticated;
    create role anon;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql as
      $$ select current_setting('request.jwt.claim.sub',true)::uuid $$;
    grant usage on schema auth to authenticated;
  `)
  for (const file of fs.readdirSync(migrations).filter(f => f.endsWith('.sql')).sort()) {
    console.log(file)
    let sql = fs.readFileSync(path.join(migrations, file), 'utf8')
    if (process.argv.includes('--simulate-init-fix') && sql.includes('FOR INSERT OR DELETE')) {
      console.warn('SIMULATION ONLY: separate INSERT and DELETE policies in memory')
      sql = sql.replace('FOR INSERT OR DELETE TO authenticated', `FOR DELETE TO authenticated
        USING (public.get_user_role() = 'admin');
        CREATE POLICY "Projects insert test" ON public.projects FOR INSERT TO authenticated`)
    }
    await db.exec(sql)
    if (file.endsWith('_init.sql')) {
      // The vendor migration references two profiles before the normal seed runs.
      for (const n of [3,4,5,6]) await db.exec(`
        insert into auth.users values ('${uid(n)}');
        insert into profiles(id,phone_number,full_name,role)
        values ('${uid(n)}','000${n}','Test ${n}','${n % 2 ? 'site_manager' : 'subcontractor'}');
      `)
    }
  }
  for (const i of [1,2]) await db.exec(`
    insert into projects(id,project_code,vinhomes_block,vinhomes_floor_căn,client_name,site_manager_id,subcontractor_id)
      values ('${uid(i)}','QA${i}','QA','A','Sample','${uid(i*2+1)}','${uid(i*2+2)}');
    insert into logistics_tracking(id,project_id,factory_location,container_code,packing_list_count)
      values ('${uid(i)}','${uid(i)}','Quảng Châu','QA${i}',10);
    insert into site_reports(project_id,subcontractor_id,image_url,gps_latitude,gps_longitude)
      values ('${uid(i)}','${uid(i*2+2)}','mock',0,0);
    insert into bom_materials(project_id,sku,item_name,unit) values ('${uid(i)}','QA','Sample','pcs');
  `)
  await db.exec('grant select,insert,update,delete on all tables in schema public to authenticated; set role authenticated;')
  let failed = 0
  async function check(label, sql, expected) {
    await db.exec('begin')
    let count
    try {
      count = (await db.query(sql)).rows.length
    } catch (error) {
      if (error.code !== '42501') throw error
      count = 0
    } finally { await db.exec('rollback') }
    console.log(count === expected ? 'PASS' : 'FAIL',label,count,'expected',expected)
    if (count !== expected) failed++
  }
  for (const n of [3,4]) {
    const manager = n === 3
    console.log(manager ? 'site_manager' : 'subcontractor')
    await db.exec(`set request.jwt.claim.sub = '${uid(n)}'`)
    await check('assigned projects', 'select id from projects', 1)
    for (const table of ['site_reports','bom_materials','logistics_tracking']) {
      await check(table, 'select id from '+table, manager ? 2 : 1)
    }
    await check('QC', `update site_reports set qc_status='passed' where project_id='${uid(1)}' returning id`,manager ? 1 : 0)
    await check('own shipment', `select * from fn_scan_container_package('${uid(1)}',1)`,1)
    if (!manager) for (const i of [1,2]) {
      const expected = i === 1 ? 1 : 0
      await check('report project '+i, `insert into site_reports(project_id,subcontractor_id,image_url,gps_latitude,gps_longitude) values ('${uid(i)}',auth.uid(),'mock',0,0) returning id`,expected)
      await check('materials project '+i, `insert into material_requests(project_id,subcontractor_id,sku) values ('${uid(i)}',auth.uid(),'QA') returning id`,expected)
      if (i===2) await check('unassigned shipment', `select * from fn_scan_container_package('${uid(i)}',1)`,0)
    }
  }
  if (failed) process.exitCode = 1
}
test().catch(e => { console.error(e.message,e.code,e.position); process.exitCode = 1 }).finally(() => db.close())
