import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { supabase } from './supabaseClient.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// ==================== Functions API ====================

app.get('/api/functions', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('functions')
      .select('*')
      .order('function_date', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Error fetching functions:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/functions/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('functions')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return res.status(404).json({ error: 'Function not found' });
      throw error;
    }
    res.json(data);
  } catch (err) {
    console.error('Error fetching function:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/functions', async (req, res) => {
  try {
    const {
      function_name, function_date, function_owner, details,
      thalaivan_initial, thalaivan_name, thalaivan_business,
      thalaivi_initial, thalaivi_name, thalaivi_business,
      hall_name, village_name, start_time, finish_time
    } = req.body;

    const { data, error } = await supabase
      .from('functions')
      .insert([{
        function_name, function_date, function_owner, details,
        thalaivan_initial, thalaivan_name, thalaivan_business,
        thalaivi_initial, thalaivi_name, thalaivi_business,
        hall_name, village_name, start_time, finish_time
      }])
      .select()
      .single();
    if (error) throw error;
    res.json({ id: data.id });
  } catch (err) {
    console.error('Error creating function:', err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/functions/:id', async (req, res) => {
  try {
    const {
      function_name, function_date, function_owner, details,
      thalaivan_initial, thalaivan_name, thalaivan_business,
      thalaivi_initial, thalaivi_name, thalaivi_business,
      hall_name, village_name, start_time, finish_time
    } = req.body;

    const { error } = await supabase
      .from('functions')
      .update({
        function_name, function_date, function_owner, details,
        thalaivan_initial, thalaivan_name, thalaivan_business,
        thalaivi_initial, thalaivi_name, thalaivi_business,
        hall_name, village_name, start_time, finish_time
      })
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating function:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/functions/:id', async (req, res) => {
  try {
    const functionId = req.params.id;
    
    // Check if function exists
    const { data: fn, error: findErr } = await supabase
      .from('functions')
      .select('*')
      .eq('id', functionId)
      .single();
    if (findErr) {
      if (findErr.code === 'PGRST116') return res.status(404).json({ error: 'Function not found' });
      throw findErr;
    }

    // Delete the function (CASCADE will delete associated entries)
    const { error } = await supabase
      .from('functions')
      .delete()
      .eq('id', functionId);
    if (error) throw error;
    
    console.log(`✓ Function ${functionId} deleted successfully (CASCADE)`);
    res.json({ success: true, message: 'Function and all entries deleted successfully' });
  } catch (err) {
    console.error('Error deleting function:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== Entries API ====================

app.get('/api/entries', async (req, res) => {
  try {
    const { function_id } = req.query;
    let query = supabase.from('moi_entries').select('*');
    if (function_id) query = query.eq('function_id', function_id);
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    if (error) throw error;
    
    // Map snake_case back to camelCase for client compatibility
    const mapped = data.map(row => ({ ...row, villageInitial: row.village_initial }));
    res.json(mapped);
  } catch (err) {
    console.error('Error fetching entries:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/entries/phone/:phone', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('moi_entries')
      .select('*')
      .eq('phone', req.params.phone)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    const mapped = data ? { ...data, villageInitial: data.village_initial } : {};
    res.json(mapped);
  } catch (err) {
    console.error('Error fetching entry by phone:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/entries', async (req, res) => {
  try {
    const { initial, name, village, villageInitial, business, husband_business, wife_business, relation, phone, amount, payment_type, function_id } = req.body;
    
    if (!name || !amount || !function_id) {
      return res.status(400).json({ error: 'Missing required fields: name, amount, or function_id' });
    }
    
    // Check phone uniqueness within function
    if (phone && phone.trim() !== '') {
      const { data: existing, error: checkErr } = await supabase
        .from('moi_entries')
        .select('id, name')
        .eq('phone', phone)
        .eq('function_id', function_id)
        .maybeSingle();
      if (checkErr) throw checkErr;
      if (existing) {
        return res.status(400).json({
          error: 'Phone number already exists',
          message: `This phone number is already registered for ${existing.name} in this function.`,
          existingName: existing.name
        });
      }
    }
    
    const { data, error } = await supabase
      .from('moi_entries')
      .insert([{
        initial, name, village,
        village_initial: villageInitial,
        business, husband_business, wife_business,
        relation, phone, amount, payment_type, function_id
      }])
      .select()
      .single();
    if (error) throw error;
    res.json({ id: data.id });
  } catch (err) {
    console.error('Error creating entry:', err);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/entries/:id', async (req, res) => {
  try {
    const { initial, name, village, villageInitial, business, husband_business, wife_business, relation, phone, amount, payment_type } = req.body;
    
    // Check phone uniqueness (excluding current entry)
    if (phone && phone.trim() !== '') {
      const { data: existing, error: checkErr } = await supabase
        .from('moi_entries')
        .select('id, name')
        .eq('phone', phone)
        .neq('id', req.params.id)
        .maybeSingle();
      if (checkErr) throw checkErr;
      if (existing) {
        return res.status(400).json({
          error: 'Phone number already exists',
          message: `This phone number is already registered for ${existing.name}.`,
          existingName: existing.name
        });
      }
    }
    
    const { error } = await supabase
      .from('moi_entries')
      .update({
        initial, name, village,
        village_initial: villageInitial,
        business, husband_business, wife_business,
        relation, phone, amount, payment_type
      })
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating entry:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/entries/:id', async (req, res) => {
  try {
    // Fetch entry with function name
    const { data: entry, error: fetchErr } = await supabase
      .from('moi_entries')
      .select('*, functions(function_name)')
      .eq('id', req.params.id)
      .single();
    if (fetchErr) {
      if (fetchErr.code === 'PGRST116') return res.status(404).json({ error: 'Entry not found' });
      throw fetchErr;
    }
    
    // Insert into deleted_entries (soft delete)
    const { error: insertErr } = await supabase
      .from('deleted_entries')
      .insert([{
        original_id: entry.id,
        initial: entry.initial,
        name: entry.name,
        village: entry.village,
        village_initial: entry.village_initial,
        business: entry.business,
        relation: entry.relation,
        phone: entry.phone,
        amount: entry.amount,
        payment_type: entry.payment_type,
        function_id: entry.function_id,
        function_name: entry.functions?.function_name || null,
        created_at: entry.created_at
      }]);
    if (insertErr) throw insertErr;
    
    // Delete from moi_entries
    const { error: delErr } = await supabase
      .from('moi_entries')
      .delete()
      .eq('id', req.params.id);
    if (delErr) throw delErr;
    
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting entry:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== Bin API ====================

app.get('/api/bin', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('deleted_entries')
      .select('*')
      .order('deleted_at', { ascending: false });
    if (error) throw error;
    const mapped = data.map(row => ({ ...row, villageInitial: row.village_initial }));
    res.json(mapped);
  } catch (err) {
    console.error('Error fetching bin:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bin/function/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('deleted_entries')
      .select('*')
      .eq('function_id', req.params.id)
      .order('deleted_at', { ascending: false });
    if (error) throw error;
    const mapped = data.map(row => ({ ...row, villageInitial: row.village_initial }));
    res.json(mapped);
  } catch (err) {
    console.error('Error fetching bin by function:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bin/restore/:id', async (req, res) => {
  try {
    // Fetch deleted entry
    const { data: entry, error: fetchErr } = await supabase
      .from('deleted_entries')
      .select('*')
      .eq('id', req.params.id)
      .single();
    if (fetchErr) {
      if (fetchErr.code === 'PGRST116') return res.status(404).json({ error: 'Entry not found in bin' });
      throw fetchErr;
    }
    
    // Insert back into moi_entries
    const { data: restored, error: insertErr } = await supabase
      .from('moi_entries')
      .insert([{
        initial: entry.initial,
        name: entry.name,
        village: entry.village,
        village_initial: entry.village_initial,
        business: entry.business,
        relation: entry.relation,
        phone: entry.phone,
        amount: entry.amount,
        payment_type: entry.payment_type,
        function_id: entry.function_id,
        created_at: entry.created_at
      }])
      .select()
      .single();
    if (insertErr) throw insertErr;
    
    // Delete from deleted_entries
    const { error: delErr } = await supabase
      .from('deleted_entries')
      .delete()
      .eq('id', req.params.id);
    if (delErr) throw delErr;
    
    res.json({ success: true, id: restored.id });
  } catch (err) {
    console.error('Error restoring entry:', err);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/bin/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('deleted_entries')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Error permanent deleting:', err);
    res.status(500).json({ error: err.message });
  }
});

// ==================== Reports API ====================

app.get('/api/reports/function/:id', async (req, res) => {
  try {
    const { data: entries, error } = await supabase
      .from('moi_entries')
      .select('*')
      .eq('function_id', req.params.id);
    if (error) throw error;
    
    const mapped = entries.map(row => ({ ...row, villageInitial: row.village_initial }));
    const totalEntries = mapped.length;
    const totalCollection = mapped.reduce((sum, e) => sum + Number(e.amount), 0);
    const cashCollection = mapped.filter(e => e.payment_type === 'Cash').reduce((sum, e) => sum + Number(e.amount), 0);
    const upiCollection = mapped.filter(e => e.payment_type === 'UPI').reduce((sum, e) => sum + Number(e.amount), 0);
    
    res.json({ entries: mapped, stats: { totalEntries, totalCollection, cashCollection, upiCollection } });
  } catch (err) {
    console.error('Error fetching report:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/search', async (req, res) => {
  try {
    const { name } = req.query;
    const { data, error } = await supabase
      .from('moi_entries')
      .select('name')
      .ilike('name', `${name}%`)
      .order('name')
      .limit(5);
    if (error) throw error;
    // Get distinct names
    const unique = [...new Set(data.map(r => r.name))].map(n => ({ name: n }));
    res.json(unique);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/search-villages', async (req, res) => {
  try {
    const { village } = req.query;
    const { data, error } = await supabase
      .from('moi_entries')
      .select('village')
      .ilike('village', `${village}%`)
      .not('village', 'is', null)
      .neq('village', '')
      .order('village')
      .limit(20);
    if (error) throw error;
    const unique = [...new Set(data.map(r => r.village))].slice(0, 5).map(v => ({ village: v }));
    res.json(unique);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/search-phone', async (req, res) => {
  try {
    const { phone } = req.query;
    const { data, error } = await supabase
      .from('moi_entries')
      .select('phone, name')
      .ilike('phone', `${phone}%`)
      .not('phone', 'is', null)
      .neq('phone', '')
      .order('phone')
      .limit(5);
    if (error) throw error;
    // Deduplicate by phone
    const seen = new Set();
    const unique = data.filter(r => {
      if (seen.has(r.phone)) return false;
      seen.add(r.phone);
      return true;
    });
    res.json(unique);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/search-business', async (req, res) => {
  try {
    const { business } = req.query;
    const { data, error } = await supabase
      .from('moi_entries')
      .select('business')
      .ilike('business', `${business}%`)
      .not('business', 'is', null)
      .neq('business', '')
      .order('business')
      .limit(20);
    if (error) throw error;
    const unique = [...new Set(data.map(r => r.business))].slice(0, 5).map(b => ({ business: b }));
    res.json(unique);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/search-relation', async (req, res) => {
  try {
    const { relation } = req.query;
    const { data, error } = await supabase
      .from('moi_entries')
      .select('relation')
      .ilike('relation', `${relation}%`)
      .not('relation', 'is', null)
      .neq('relation', '')
      .order('relation')
      .limit(20);
    if (error) throw error;
    const unique = [...new Set(data.map(r => r.relation))].slice(0, 5).map(r => ({ relation: r }));
    res.json(unique);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== Transliterate API ====================

app.post('/api/transliterate', async (req, res) => {
  const { text } = req.body;
  
  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Text is required' });
  }
  
  try {
    const https = await import('https');
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=ta-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
    
    https.get(url, (response) => {
      let data = '';
      response.on('data', (chunk) => { data += chunk; });
      response.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          if (jsonData && jsonData[1] && jsonData[1][0] && jsonData[1][0][1] && jsonData[1][0][1][0]) {
            const tamilText = jsonData[1][0][1][0];
            res.json({ success: true, tamilText });
          } else {
            res.status(500).json({ error: 'Invalid response from Google API', debug: jsonData });
          }
        } catch (parseError) {
          res.status(500).json({ error: 'Failed to parse Google API response' });
        }
      });
    }).on('error', (error) => {
      res.status(500).json({ error: 'Failed to connect to Google API', message: error.message });
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to transliterate', message: error.message });
  }
});

// ==================== Village Management API ====================

app.get('/api/villages', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('moi_entries')
      .select('village')
      .not('village', 'is', null)
      .neq('village', '');
    if (error) throw error;
    
    // Group and count villages
    const villageCounts = {};
    data.forEach(row => {
      villageCounts[row.village] = (villageCounts[row.village] || 0) + 1;
    });
    const result = Object.entries(villageCounts)
      .map(([village, count]) => ({ village, count }))
      .sort((a, b) => a.village.localeCompare(b.village));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/villages/rename', async (req, res) => {
  try {
    const { oldName, newName } = req.body;
    if (!oldName || !newName) return res.status(400).json({ error: 'Both old and new names are required' });
    if (oldName === newName) return res.status(400).json({ error: 'Old and new names cannot be the same' });
    
    // Count matching entries first
    const { data: matching, error: countErr } = await supabase
      .from('moi_entries')
      .select('id')
      .eq('village', oldName);
    if (countErr) throw countErr;
    
    const { error } = await supabase
      .from('moi_entries')
      .update({ village: newName })
      .eq('village', oldName);
    if (error) throw error;
    
    res.json({
      success: true,
      updated: matching.length,
      message: `Updated ${matching.length} records from "${oldName}" to "${newName}"`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== Start Server ====================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
