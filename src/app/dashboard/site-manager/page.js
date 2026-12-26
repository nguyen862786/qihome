'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDashboardProfile } from '@/components/useBrowserRecord';
import { isSupabaseLive } from '@/lib/dbService';
import SiteReportImage from '@/components/SiteReportImage';
import { supabase } from '@/lib/supabase';

const MOCK_PROJECTS = [
  { id: 'b0000000-0000-0000-0000-000000000002', project_code: 'PRJ-HAUNGHIA-102', vinhomes_floor_căn: 'Tầng 08 - Căn 08A1' },
  { id: 'b0000000-0000-0000-0000-000000000003', project_code: 'PRJ-HAUNGHIA-103', vinhomes_floor_căn: 'Tầng 15 - Căn 1502' }
];

const MOCK_REPORTS = [
  { id: 'rep-1', project_id: 'b0000000-0000-0000-0000-000000000003', subcontractor: { full_name: 'Thầu Phụ Hùng Vương' }, image_url: '/images/oppein/hero-kitchens.webp', qc_notes: 'Ảnh minh họa tủ bếp' }
];

export default function SiteManagerDashboard() {
  const profile = useDashboardProfile('site_manager');
  return profile && <Workspace key={profile.id} profile={profile} />;
}

function Workspace({ profile }) {
  const router = useRouter();

  const isLive = isSupabaseLive();
  
  // App states
  const [projects, setProjects] = useState(isLive ? [] : MOCK_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState(isLive ? '' : MOCK_PROJECTS[1].id);
  const [pendingReports, setPendingReports] = useState(isLive ? [] : MOCK_REPORTS);
  const [selectedReportId, setSelectedReportId] = useState(isLive ? '' : MOCK_REPORTS[0].id);
  
  const [qcStatus, setQcStatus] = useState('passed');
  const [qcNotes, setQcNotes] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Digital Checklist checklist items state
  const [checklist, setChecklist] = useState({
    woodGap: false,
    woodSurface: false,
    woodFittings: false,
    paintSurface: false,
    paintAngles: false,
    electricOutlet: false,
    electricDevices: false
  });

  // Canvas Signature state
  const canvasRef = useRef(null);
  const drawing = useRef(false);

  // Fallback mock projects for sandbox
  useEffect(() => {
    if (!isLive) return;
    let active = true;
    supabase.from('projects').select('id, project_code, vinhomes_floor_căn')
      .eq('site_manager_id', profile.id).then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error('Không tải được dự án', error.message);
          return;
        }
        setProjects(data);
        setSelectedProjectId(data[0]?.id || '');
      });
    return () => { active = false; };
  }, [profile.id, isLive]);

  const [revision, refreshReports] = React.useReducer(n => n + 1, 0);
  useEffect(() => {
    if (!selectedProjectId || !isLive) return;
    const controller = new AbortController();
    supabase.from('site_reports')
      .select('id,project_id,image_url,qc_status,qc_notes,subcontractor:subcontractor_id(full_name)')
      .eq('project_id', selectedProjectId)
      .eq('qc_status', 'pending')
      .abortSignal(controller.signal)
      .then(({ data, error }) => {
        if (controller.signal.aborted) return;
        if (error) console.error('Không tải được báo cáo', error.message);
        setPendingReports(data || []);
        setSelectedReportId(data?.[0]?.id || '');
      });
    return () => controller.abort();
  }, [isLive, selectedProjectId, revision]);

  // Canvas drawing initializer
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#14151b'; // dark stroke
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.fillStyle = '#faf8f5'; // light cream background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    initCanvas();
  }, [selectedProjectId, selectedReportId]);

  // Drawing operations
  const startDrawing = (e) => {
    drawing.current = true;
    canvasRef.current.getContext('2d').beginPath();
    draw(e);
  };

  const endDrawing = () => {
    drawing.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
    }
  };

  const draw = (e) => {
    if (!drawing.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const rect = canvas.getBoundingClientRect();
    const point = e.touches?.[0] || e;
    const x = (point.clientX - rect.left) * canvas.width / rect.width;
    const y = (point.clientY - rect.top) * canvas.height / rect.height;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearSignature = () => {
    initCanvas();
  };

  const resetInspection = () => {
    setChecklist(prev => Object.fromEntries(Object.keys(prev).map(key => [key, false])));
    setQcNotes('');
    setQcStatus('passed');
    setSuccess('');
  };

  const handleCheckToggle = (key) => {
    setChecklist({ ...checklist, [key]: !checklist[key] });
  };

  // Submit QC checklist & sign to DB
  const handleSubmitQC = async (e) => {
    e.preventDefault();
    
    // Validate checklists for passes
    if (qcStatus === 'passed') {
      const allChecked = Object.values(checklist).every(v => v === true);
      if (!allChecked) {
        alert('⚠️ Để duyệt ĐẠT nghiệm thu, giám sát bắt buộc phải tích kiểm tra đầy đủ các tiêu chí kỹ thuật trong Checklist QC điện tử!');
        return;
      }
    }

    if (!report) return;
    setSubmitting(true);

    try {
      const project = projects.find(p => p.id === selectedProjectId);
      const projectCode = project ? project.project_code : 'PRJ-MOCK';

      if (isLive && selectedReportId) {
        // 1. Update site report status in Supabase
        const { error: rError } = await supabase
          .from('site_reports')
          .update({
            qc_status: qcStatus,
            qc_notes: qcNotes
          })
          .eq('id', selectedReportId);

        if (rError) throw rError;

        // 2. Update project status dynamically
        const nextProjectStatus = qcStatus === 'passed' ? 'completed' : 'in_production';
        const { error: pError } = await supabase
          .from('projects')
          .update({ status: nextProjectStatus })
          .eq('id', selectedProjectId);

        if (pError) throw pError;

        // 3. Write to Audit Log
        await supabase
          .from('audit_logs')
          .insert([
            {
              user_id: profile.id,
              action: `QC_INSPECTION_${qcStatus.toUpperCase()}`,
              table_name: 'site_reports',
              record_id: selectedReportId,
              new_data: { status: qcStatus, notes: qcNotes, project: projectCode }
            }
          ]);

        setSuccess(`Đã ký nghiệm thu và cập nhật trạng thái dự án ${projectCode} thành công trên LIVE DB!`);
        setSelectedReportId('');
        refreshReports();
      } else {
        // Mock Sandbox Fallback
        setSuccess(`Đã ký nghiệm thu và cập nhật trạng thái dự án ${projectCode} thành công (Mô phỏng Sandbox)!`);
        setPendingReports(prev => prev.filter(r => r.id !== selectedReportId));
      }
      
      // Reset checks
      setChecklist({
        woodGap: false,
        woodSurface: false,
        woodFittings: false,
        paintSurface: false,
        paintAngles: false,
        electricOutlet: false,
        electricDevices: false
      });
      clearSignature();
      setQcNotes('');
    } catch (err) {
      alert('Lỗi gửi kết quả nghiệm thu: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const reports = pendingReports.filter(row => row.project_id === selectedProjectId);
  const report = reports.find(row => row.id === selectedReportId);
  return (
    <div className="min-h-screen text-slate-800 flex flex-col items-center bg-[#faf8f5]">
      {/* Navbar Header matching style */}
      <div className="w-full max-w-lg bg-white border-b border-[#ebdcb9] p-4 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-[#c49a62] bg-[#c49a62]/10 border border-[#c49a62]/20 px-2 py-0.5 rounded-lg text-sm">Qi</span>
          <span className="font-bold text-sm text-slate-900">Giám Sát Công Trình {isLive && '🟢'}</span>
        </div>
        <button onClick={() => router.push('/')} className="text-xs text-slate-500 hover:text-slate-900 transition font-semibold">
          Đóng
        </button>
      </div>

      <div className="w-full max-w-lg p-4 space-y-6">
        {/* User context card */}
        <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4 grid gap-3 shadow-sm">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500">Giám sát phụ trách</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{profile.name}</div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500">Dự án:</span>
            <select
              value={selectedProjectId}
              onChange={e => {
                const id = e.target.value;
                setSelectedProjectId(id);
                const rows = isLive ? [] : pendingReports.filter(row => row.project_id === id);
                setSelectedReportId(rows[0]?.id || '');
                if (isLive) setPendingReports([]);
                resetInspection();
              }}
              aria-label="Chọn dự án" className="w-full min-w-0 flex-1 bg-[#faf8f5] border border-[#ebdcb9] text-xs text-stone-800 px-2 py-3 rounded focus:outline-none font-bold"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.project_code}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-600" aria-live="polite">
            {projects.find(row => row.id === selectedProjectId)?.vinhomes_floor_căn || 'Chưa chọn căn hộ'}
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs p-3.5 rounded-xl leading-relaxed">
            {success}
          </div>
        )}

        {/* Digital Checklist Form */}
        <form onSubmit={handleSubmitQC} className="bg-white border border-[#ebdcb9] rounded-2xl p-5 space-y-6 shadow-sm">
          <div className="flex flex-wrap gap-2 items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Cổng Nghiệm thu QA/QC</h3>
            
            {reports.length > 0 && (
              <select
                value={selectedReportId}
                onChange={e => { setSelectedReportId(e.target.value); resetInspection(); }}
                className="max-w-full bg-[#faf8f5] border border-[#ebdcb9] rounded px-2 py-1 text-[10px] text-slate-700 focus:outline-none"
              >
                {reports.map(rep => (
                  <option key={rep.id} value={rep.id}>
                    Ảnh báo cáo từ: {rep.subcontractor?.full_name || 'Thợ phụ'}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Pending Report Image View */}
          {reports.length > 0 && (
            <div className="space-y-2">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">{isLive ? 'Ảnh báo cáo chờ duyệt' : 'Ảnh minh họa · Báo cáo mẫu'}</label>
              <div className="relative rounded-xl overflow-hidden border border-[#ebdcb9] aspect-video bg-[#faf8f5]">
                <SiteReportImage source={report?.image_url} alt="Ảnh báo cáo thi công" />
              </div>
            </div>
          )}

          {/* Checklist Area */}
          <div className="space-y-4">
            {/* Category 1: Woodwork */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#c49a62] mb-2">
                Hạng mục 1: Đồ gỗ liền tường (Tủ bếp, tủ quần áo, tivi)
              </div>
              <div className="space-y-2 bg-[#faf8f5] p-3 rounded-xl border border-[#ebdcb9]">
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={checklist.woodGap}
                    onChange={() => handleCheckToggle('woodGap')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Đo khít: Khe hở cánh tủ ≤ 1.5mm, không vênh lệch.</span>
                </label>
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.woodSurface}
                    onChange={() => handleCheckToggle('woodSurface')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Bề mặt: Phủ Melamine/Acrylic An Cường không trầy, dán nẹp khít.</span>
                </label>
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.woodFittings}
                    onChange={() => handleCheckToggle('woodFittings')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Phụ kiện: Bản lề, ray trượt giảm chấn Blum trơn tru, không ồn.</span>
                </label>
              </div>
            </div>

            {/* Category 2: Paint */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#c49a62] mb-2">
                Hạng mục 2: Phần sơn bả & Trần thạch cao
              </div>
              <div className="space-y-2 bg-[#faf8f5] p-3 rounded-xl border border-[#ebdcb9]">
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.paintSurface}
                    onChange={() => handleCheckToggle('paintSurface')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Bề mặt trần/tường: Đèn quét phẳng khít, sơn Dulux không loang màu.</span>
                </label>
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.paintAngles}
                    onChange={() => handleCheckToggle('paintAngles')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Góc cạnh: Góc tường, góc thạch cao vuông góc 90 độ, không sứt mẻ.</span>
                </label>
              </div>
            </div>

            {/* Category 3: Electric */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#c49a62] mb-2">
                Hạng mục 3: Hệ thống điện - Đèn chiếu sáng
              </div>
              <div className="space-y-2 bg-[#faf8f5] p-3 rounded-xl border border-[#ebdcb9]">
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.electricOutlet}
                    onChange={() => handleCheckToggle('electricOutlet')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Ổ cắm âm tường: Nguồn điện ổn định, đo kiểm đạt chuẩn an toàn.</span>
                </label>
                <label className="flex items-start space-x-2.5 text-xs text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={checklist.electricDevices}
                    onChange={() => handleCheckToggle('electricDevices')}
                    className="mt-0.5 rounded accent-[#c49a62]" 
                  />
                  <span>Thiết bị: Đèn led, chùm bật sáng đồng bộ theo phối cảnh AI.</span>
                </label>
              </div>
            </div>
          </div>

          {/* Assessment status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Kết luận Nghiệm thu</label>
              <select
                value={qcStatus}
                onChange={(e) => setQcStatus(e.target.value)}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#c49a62]"
              >
                <option value="passed">🟢 ĐẠT (Passed)</option>
                <option value="failed">🔴 KHÔNG ĐẠT (Rework)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Ghi chú QC / Lỗi sửa</label>
              <input
                type="text"
                placeholder="Ghi chú vị trí lỗi..."
                value={qcNotes}
                onChange={(e) => setQcNotes(e.target.value)}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#c49a62]"
              />
            </div>
          </div>

          {/* Handwritten Signature */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">Chữ ký tay điện tử của Giám sát</label>
              <button 
                type="button" 
                onClick={clearSignature}
                className="text-[9px] font-bold text-[#c49a62] hover:text-[#b08752] uppercase"
              >
                Xóa ký lại
              </button>
            </div>
            <div className="border border-[#ebdcb9] rounded-xl overflow-hidden shadow-inner">
              <canvas
                ref={canvasRef}
                width={450}
                height={120}
                onMouseDown={startDrawing}
                onMouseUp={endDrawing}
                onMouseLeave={endDrawing}
                onMouseMove={draw}
                onTouchStart={startDrawing}
                onTouchEnd={endDrawing}
                onTouchMove={draw}
                className="w-full cursor-crosshair touch-none"
                style={{ backgroundColor: '#faf8f5' }}
              ></canvas>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || (!report)}
            className="w-full bg-[#c49a62] hover:bg-[#b08752] disabled:opacity-50 text-white font-bold py-3 rounded-xl transition text-center text-xs shadow-sm"
          >
            {submitting ? 'Đang gửi quyết định...' : !report ? 'Không có báo cáo nào cần duyệt' : '✓ Xác nhận & Đóng gói Biên Bản QC'}
          </button>
        </form>
      </div>
    </div>
  );
}
