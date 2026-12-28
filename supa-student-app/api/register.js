import { createClient } from '@supabase/supabase-js';

// إنشاء اتصال بسوبابيز
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// ---------------- GET: جلب أنواع الرحلات المسموح بها ----------------
export async function getAllowedTripTypes() {
  const { data, error } = await supabase.from('trip_types').select('type');
  if (error) throw new Error(error.message);
  return data.map(item => item.type); // نحول النتائج لمصفوفة نصوص
}

// ---------------- POST: تسجيل الطالب ----------------
export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { name, phone, level, department, trip_type, notes } = req.body;

      // جلب أنواع الرحلات المسموح بها
      const allowedTrips = await getAllowedTripTypes();

      // التحقق من أن النوع المختار مسموح
      if (!allowedTrips.includes(trip_type)) {
        return res.status(400).json({ success: false, error: '❌ نوع الرحلة غير مسموح' });
      }

      const { data, error } = await supabase
        .from('students')
        .insert([{ name, phone, level, department, trip_type, notes }]);

      if (error) throw new Error(error.message);

      return res.status(200).json({ success: true, data });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  } else if (req.method === 'GET') {
    try {
      const allowedTrips = await getAllowedTripTypes();
      return res.status(200).json({ success: true, allowedTrips });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
