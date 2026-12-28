import { createClient } from '@supabase/supabase-js';

// إنشاء اتصال بـ Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// ---------------- GET: جلب كل أنواع الرحلات المسموح بها ----------------
async function getAllowedTripTypes() {
  const { data, error } = await supabase
    .from('trip_types')
    .select('type');

  if (error) throw new Error(error.message);
  return data.map(item => item.type); // array of allowed types
}

// ---------------- POST: تسجيل الطالب ----------------
export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { name, phone, level, department, trip_type, notes } = req.body;

      // جلب أنواع الرحلات المسموح بها من جدول trip_types
      const allowedTripTypes = await getAllowedTripTypes();

      // تحقق أن نوع الرحلة المرسل موجود في الأنواع المسموح بها
      if (!allowedTripTypes.includes(trip_type)) {
        return res.status(400).json({ 
          success: false, 
          error: `❌ نوع الرحلة "${trip_type}" غير مسموح` 
        });
      }

      const { data, error } = await supabase
        .from('students')
        .insert([{ name, phone, level, department, trip_type, notes }]);

      if (error) throw new Error(error.message);

      return res.status(200).json({ success: true, data });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  } 
  else if (req.method === 'GET') {
    // GET Endpoint لجلب كل أنواع الرحلات المسموح بها
    try {
      const allowedTripTypes = await getAllowedTripTypes();
      return res.status(200).json({ success: true, allowedTripTypes });
    } catch (e) {
      return res.status(500).json({ success: false, error: e.message });
    }
  } 
  else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
