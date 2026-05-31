import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    url?: string;
    excerpt?: string;
    summary?: string;
    content?: string;
  };

  const apiKey = process.env.OPENAI_API_KEY;
  const title = (body.title ?? '').trim();
  const url = (body.url ?? '').trim();
  const excerpt = (body.excerpt ?? body.summary ?? body.content ?? '').trim();

  if (!title && !excerpt) {
    return NextResponse.json({ error: 'กรุณาส่งหัวข้อหรือเนื้อหาสำหรับสรุป' }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'ยังไม่ได้ตั้งค่า OPENAI_API_KEY บน server',
        aiSummary: null,
      },
      { status: 503 }
    );
  }

  const prompt = [
    'คุณคือผู้ช่วยสรุปข่าวสำหรับครูไทยใน Kongyot Workspace',
    'สรุปจากข้อมูลที่ให้เท่านั้น ถ้าข้อมูลไม่พอให้ระบุอย่างระมัดระวัง',
    'ตอบเป็นภาษาไทย กระชับ ใช้ประโยชน์กับครูได้จริง',
    '',
    'รูปแบบคำตอบต้องเป็น 3 ข้อเท่านั้น:',
    '1. สรุปสั้น ๆ: ...',
    '2. เกี่ยวข้องกับครูอย่างไร: ...',
    '3. เหมาะกับระดับชั้นใด: อนุบาล / ประถม / มัธยม / ทั่วไป',
    '',
    `หัวข้อ: ${title || '-'}`,
    `ข้อความย่อ: ${excerpt || '-'}`,
    `ลิงก์ต้นฉบับ: ${url || '-'}`,
  ].join('\n');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 450,
      messages: [
        {
          role: 'system',
          content: 'คุณสรุปข่าวภาษาไทยสำหรับครู โดยไม่แต่งข้อมูลเพิ่มและตอบตามรูปแบบที่กำหนดเท่านั้น',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    return NextResponse.json(
      {
        error: 'สรุปด้วย AI ไม่สำเร็จ',
        detail: errorText.slice(0, 500),
        aiSummary: null,
      },
      { status: response.status }
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const aiSummary = data.choices?.[0]?.message?.content?.trim() ?? '';

  return NextResponse.json({
    status: 'completed',
    aiSummary,
  });
}
