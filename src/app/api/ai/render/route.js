import { NextResponse } from 'next/server';
import { OPPEIN_CATALOG_ITEMS } from '@/data/oppeinCatalog';
import { buildFactoryBomCadPayload } from '@/lib/exportSpecs';

const STYLE_IMAGES = {
  modern: '/images/oppein/hero-kitchens.webp',
  minimalist: '/images/oppein/cat-wardrobe-1.webp',
  indochine: '/images/oppein/cat-kitchen-1.webp',
  neoclassical: '/images/oppein/cat-door-1.webp',
};

const REPLICATE_MODEL_VERSION = 'da77bc59ef60420d73086cf4a5d40d5072c0f787b22f4d6a9a54558e836224ec';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      block = 'Công trình nhà ở tiêu chuẩn',
      floorApartment = 'Mặt bằng thiết kế',
      style = 'modern',
      budget = 'premium',
      factoryLocation = 'Quảng Châu',
      applyVinhomesProgram = false,
      selectedItems = [],
      customPrompt = '',
    } = body;

    const replicateToken = process.env.REPLICATE_API_TOKEN;
    const isLiveAI = replicateToken && !replicateToken.includes('your-replicate-api-token');
    let imageUrl = STYLE_IMAGES[style.toLowerCase()] || STYLE_IMAGES.modern;

    if (isLiveAI) {
      const prompt = `Photorealistic architectural interior render, OPPEIN customized cabinetry, ${style} style, ${budget} finish, clean natural lighting, ${customPrompt}`;
      try {
        const startResponse = await fetch('https://api.replicate.com/v1/predictions', {
          method: 'POST',
          headers: {
            Authorization: `Token ${replicateToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            version: REPLICATE_MODEL_VERSION,
            input: {
              prompt,
              negative_prompt: 'deformed, bad architecture, blurry, low quality',
              num_inference_steps: 28,
              guidance_scale: 7.5,
            },
          }),
        });

        if (startResponse.ok) {
          const prediction = await startResponse.json();
          for (let i = 0; i < 8; i++) {
            await new Promise((r) => setTimeout(r, 1400));
            const pollRes = await fetch(prediction.urls.get, {
              headers: { Authorization: `Token ${replicateToken}` },
            });
            if (pollRes.ok) {
              const finalPred = await pollRes.json();
              if (finalPred.status === 'succeeded' && finalPred.output?.[0]) {
                imageUrl = finalPred.output[0];
                break;
              }
              if (finalPred.status === 'failed' || finalPred.status === 'canceled') break;
            }
          }
        }
      } catch (err) {
        console.warn('Replicate fallback sang kho ảnh OPPEIN:', err.message);
      }
    }

    const activeCatalogItems =
      Array.isArray(selectedItems) && selectedItems.length > 0
        ? selectedItems
        : OPPEIN_CATALOG_ITEMS.slice(0, 4).map((item) => ({ ...item, qty: 1 }));

    const finishMultiplier = budget === 'luxury' ? 1.2 : budget === 'standard' ? 0.9 : 1.0;

    const adjustedBoq = activeCatalogItems.map((item) => {
      const match = OPPEIN_CATALOG_ITEMS.find((c) => c.sku === item.sku) || item;
      const qty = Math.max(1, Number(item.qty || 1));
      const unitPrice = Math.round(Number(item.price || match.price || 25000000) * finishMultiplier);
      return {
        sku: match.sku,
        name: match.name,
        brand: match.brand || 'OPPEIN',
        oppein_system: match.oppein_system || 'kitchen_5_systems',
        cad_3d_url: match.cad_3d_url || `https://cdn.qihome.vn/oppein-3d/${match.sku}.dwg`,
        formaldehyde_standard: match.formaldehyde_standard || '≤ 9mg/100g',
        warranty_years: Number(match.warranty_years || 5),
        factory_origin: match.factory_origin || factoryLocation,
        dimensions_mm: match.dimensions_mm || 'May đo chuẩn mm theo mặt bằng',
        module_count: Number(match.module_count || 4),
        unit: match.unit || 'Hệ',
        qty,
        price: unitPrice,
        total: unitPrice * qty,
      };
    });

    const totalAmount = adjustedBoq.reduce((sum, item) => sum + item.total, 0);
    const isVin = Boolean(applyVinhomesProgram) || String(block).toLowerCase().includes('vinhomes');
    const vinSubsidy = isVin ? Math.round(totalAmount * 0.06) : 0;
    const projectCode = `HĐ-OPP-${Date.now().toString().slice(-6)}`;

    const bomCadSpec = buildFactoryBomCadPayload({
      projectCode,
      location: `${block} - ${floorApartment}`,
      factoryLocation,
      items: adjustedBoq,
    });

    return NextResponse.json({
      success: true,
      imageUrl,
      projectCode,
      boq: adjustedBoq,
      bomCadSpec,
      totalAmount,
      vinSubsidy,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Lỗi máy chủ AI & BOM Engine: ' + error.message },
      { status: 500 }
    );
  }
}
