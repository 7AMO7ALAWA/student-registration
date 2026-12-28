import express from "express";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(express.json());

// ✅ تقديم ملفات static (index.html + css + js) من مجلد public
app.use(express.static("public"));

// ✅ اتصال مع Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // استخدم Service Role Key
);

// 📌 API لإضافة طالب
app.post("/students", async (req, res) => {
  try {
    const { name, phone, level, department, trip_type, notes } = req.body;

    const { data, error } = await supabase
      .from("students")
      .insert([{ name, phone, level, department, trip_type, notes }]) // ✨ ضفنا notes
      .select(); // ✅ عشان يرجع البيانات كلها بما فيها created_at

    if (error) return res.status(400).json({ error: error.message });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 API لعرض الطلاب
app.get("/students", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("id", { ascending: false });

    if (error) return res.status(400).json({ error: error.message });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
