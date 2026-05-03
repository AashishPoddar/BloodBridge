/* ============================================================
   BloodBridge — Dual-Mode Data Store
   Supports both Supabase (online) and localStorage (offline).
   Toggle via USE_SUPABASE in supabase-config.js
   ============================================================ */
import { USE_SUPABASE } from './supabase-config.js';
import { getSupabase } from './supabase-client.js';

const STORAGE_KEY = 'bloodbridge_data';

function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

function genRequestCode() {
    return `REQ-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

// ── Seed Data (offline mode only) ──
function createSeedData() {
    const bb1 = 'aa000001-0000-4000-a000-000000000001', bb2 = 'aa000002-0000-4000-a000-000000000002', bb3 = 'aa000003-0000-4000-a000-000000000003', bb4 = 'aa000004-0000-4000-a000-000000000004', bb5 = 'aa000005-0000-4000-a000-000000000005';
    const bloodBanks = [
        { id: bb1, name: 'Rotary TTK Blood Bank', registration_id: 'KA-BLR-BB-2015-001', address: 'New Thippasandra Main Road, HAL 3rd Stage, Bengaluru 560075', contact: '+91 80 2529 3466', email: 'info@rotaryttkbloodbank.com', license_number: 'BLD/KA/2015/001', operating_hours: '24/7 Service', services_offered: ['Whole Blood','Platelets','Plasma','Red Cells'], lat: 12.9610, lng: 77.6503, is_active: true, created_at: new Date().toISOString() },
        { id: bb2, name: 'Karnataka Red Cross Blood Bank', registration_id: 'KA-BLR-BB-2016-002', address: '1/1 KSFC Building, Thimmaiah Road, Vasantha Nagar, Bengaluru 560052', contact: '+91 80 2226 4505', email: 'info@karnatakarbc.org', license_number: 'BLD/KA/2016/002', operating_hours: '24/7 Service', services_offered: ['Whole Blood','Platelets','Plasma'], lat: 12.9898, lng: 77.5928, is_active: true, created_at: new Date().toISOString() },
        { id: bb3, name: 'Jeeva Voluntary Blood Bank', registration_id: 'KA-BLR-BB-2017-003', address: '7, 2nd Main, Chamarajapet, Bengaluru 560018', contact: '+91 80 2667 1234', email: 'info@jeevabank.org', license_number: 'BLD/KA/2017/003', operating_hours: '24/7 Service', services_offered: ['Whole Blood','Red Cells'], lat: 12.9596, lng: 77.5698, is_active: true, created_at: new Date().toISOString() },
        { id: bb4, name: 'Lions Club Blood Bank', registration_id: 'KA-BLR-BB-2018-004', address: 'No. 45, Millers Road, Vasanth Nagar, Bengaluru 560052', contact: '+91 80 2225 4567', email: 'info@lionsbloodbank.org', license_number: 'BLD/KA/2018/004', operating_hours: '10 AM - 8 PM', services_offered: ['Whole Blood','Plasma'], lat: 12.9870, lng: 77.5860, is_active: true, created_at: new Date().toISOString() },
        { id: bb5, name: 'Bangalore Baptist Blood Bank', registration_id: 'KA-BLR-BB-2019-005', address: 'Bellary Road, Hebbal, Bengaluru 560024', contact: '+91 80 2234 5678', email: 'info@baptistbloodbank.org', license_number: 'BLD/KA/2019/005', operating_hours: '24/7 Service', services_offered: ['Whole Blood','Platelets','Red Cells'], lat: 13.0350, lng: 77.5965, is_active: true, created_at: new Date().toISOString() }
    ];
    const h1 = 'bb000001-0000-4000-a000-000000000001', h2 = 'bb000002-0000-4000-a000-000000000002', h3 = 'bb000003-0000-4000-a000-000000000003', h4 = 'bb000004-0000-4000-a000-000000000004', h5 = 'bb000005-0000-4000-a000-000000000005';
    const hospitals = [
        { id: h1, name: 'Fortis Hospital', registration_id: 'KA-BLR-H-2016-0312', address: '154/9, Bannerghatta Road, Opposite IIM-B, Bengaluru 560076', contact: '+91 80 6621 4444', email: 'info@fortishospital.com', license_number: 'HOS/KA/2016/312', specialization: 'Super Specialty', lat: 12.8901, lng: 77.5973, nearest_blood_bank_id: bb1, is_verified: true, created_at: new Date().toISOString() },
        { id: h2, name: 'Manipal Hospital', registration_id: 'KA-BLR-H-2016-0313', address: '98, HAL Old Airport Road, Kodihalli, Bengaluru 560017', contact: '+91 80 2502 4444', email: 'info@manipalhospital.com', license_number: 'HOS/KA/2016/313', specialization: 'Multi Specialty', lat: 12.9616, lng: 77.6484, nearest_blood_bank_id: bb1, is_verified: true, created_at: new Date().toISOString() },
        { id: h3, name: 'Apollo Hospital', registration_id: 'KA-BLR-H-2017-0415', address: '154/11, Bannerghatta Road, Panduranga Nagar, Bengaluru 560076', contact: '+91 80 2630 4050', email: 'info@apollohospital.com', license_number: 'HOS/KA/2017/415', specialization: 'Multi Specialty', lat: 12.8890, lng: 77.5968, nearest_blood_bank_id: bb1, is_verified: true, created_at: new Date().toISOString() },
        { id: h4, name: 'Sakra World Hospital', registration_id: 'KA-BLR-H-2018-0520', address: 'Outer Ring Road, Bellandur, Bengaluru 560103', contact: '+91 80 4969 4969', email: 'info@sakraworldhospital.com', license_number: 'HOS/KA/2018/520', specialization: 'Multi Specialty', lat: 12.9256, lng: 77.6781, nearest_blood_bank_id: bb1, is_verified: true, created_at: new Date().toISOString() },
        { id: h5, name: 'Bangalore Baptist Hospital', registration_id: 'KA-BLR-H-2015-0210', address: 'Bellary Road, Hebbal, Bengaluru 560024', contact: '+91 80 2204 0700', email: 'info@baptisthospital.com', license_number: 'HOS/KA/2015/210', specialization: 'General Hospital', lat: 13.0358, lng: 77.5970, nearest_blood_bank_id: bb2, is_verified: true, created_at: new Date().toISOString() }
    ];
    const bloodGroups = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
    const invData = { [bb1]: [16,2,10,2,6,4,13,11], [bb2]: [12,3,8,1,5,2,15,9], [bb3]: [9,1,7,3,4,1,11,6], [bb4]: [14,4,11,5,7,3,10,8], [bb5]: [8,2,6,0,3,1,12,7] };
    const inventory = [];
    for (const [bbId, units] of Object.entries(invData)) {
        bloodGroups.forEach((bg, i) => { inventory.push({ id: uuid(), blood_bank_id: bbId, blood_group: bg, units: units[i], updated_at: new Date().toISOString() }); });
    }
    const donors = [];
    const dn = ['Arjun Mehta','Priya Sharma','Vikram Reddy','Sneha Patel','Rahul Kumar','Anjali Nair','Karthik Iyer','Deepa Rao','Suresh Gowda','Meera Joshi'];
    const dBG = ['B+','O+','A+','AB-','O-','A-','B-','AB+','O+','A+'];
    const dCoords = [[12.965,77.645],[12.955,77.638],[12.97,77.655],[12.985,77.588],[12.95,77.575],[12.995,77.598],[12.963,77.565],[12.93,77.67],[13.03,77.592],[12.895,77.6]];
    const now = new Date();
    dn.forEach((name, i) => {
        const dsd = [120,45,200,95,30,180,60,150,10,250][i]; const ld = new Date(now); ld.setDate(ld.getDate() - dsd);
        donors.push({ id: `dn00000${i+1}-0000-4000-a000-00000000000${i+1}`, full_name: name, phone: `+91 98765 4321${i}`, email: name.toLowerCase().replace(' ','.') + '@email.com', blood_group: dBG[i], hemoglobin: [14.2,13.5,15,12.8,14.8,13.2,14.5,13.9,15.2,14][i], age: [28,32,25,30,27,35,29,31,26,33][i], weight: [72,58,80,55,75,62,78,60,82,65][i], height: [175,162,180,158,178,165,182,160,176,168][i], address: `${100+i}, Sample Street, Bengaluru`, city: 'Bengaluru', state: 'Karnataka', pincode: '560017', lat: dCoords[i][0], lng: dCoords[i][1], last_donation_date: ld.toISOString().split('T')[0], medical_conditions: 'None', aadhaar_number: `${1234+i} ${5678+i} ${9012+i}`, occupation: ['Engineer','Doctor','Designer','Teacher','Analyst','Nurse','Developer','Manager','Student','Consultant'][i], organization: ['TCS','Apollo','Infosys','DPS','Wipro','Manipal','Google','Amazon','IISc','Deloitte'][i], marital_status: ['Single','Married','Single','Married','Single','Married','Single','Single','Single','Married'][i], is_available: true, total_donations: [6,3,8,2,4,5,1,7,2,9][i], created_at: new Date().toISOString() });
    });
    // No seed requests or alerts — everything must be created manually
    // by hospitals (blood demand) or blood banks (donor alerts)
    const requests = [];
    const alerts = [];
    return { hospitals, bloodBanks, inventory, donors, requests, alerts, currentDonor: null };
}

// ── DataStore Class ──
class DataStore {
    constructor() {
        this._data = null;
        this._listeners = new Map();
        this._channels = [];
        this._sb = null;
        this._useSupabase = false;
    }

    async init() {
        if (USE_SUPABASE) {
            this._sb = getSupabase();
            if (this._sb) {
                this._useSupabase = true;
                console.log('[DataStore] Supabase mode active');
                await this._loadFromSupabase();
                this._subscribeRealtime();
                return;
            }
            console.warn('[DataStore] Supabase unavailable, falling back to localStorage');
        }
        this._useSupabase = false;
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) { try { this._data = JSON.parse(saved); } catch(e) { this._data = createSeedData(); } }
        else { this._data = createSeedData(); }
        if (!this._data.hospitals) this._data = createSeedData();
        this._save();
    }

    async _loadFromSupabase() {
        try {
            const [h, bb, inv, d, r, a] = await Promise.all([
                this._sb.from('hospitals').select('*'),
                this._sb.from('blood_banks').select('*'),
                this._sb.from('inventory').select('*'),
                this._sb.from('donors').select('*'),
                this._sb.from('requests').select('*').order('created_at', { ascending: false }),
                this._sb.from('alerts').select('*').order('created_at', { ascending: false }),
            ]);
            this._data = {
                hospitals: h.data || [],
                bloodBanks: bb.data || [],
                inventory: inv.data || [],
                donors: d.data || [],
                requests: r.data || [],
                alerts: a.data || [],
                currentDonor: null,
            };
            console.log(`[DataStore] Loaded: ${this._data.hospitals.length} hospitals, ${this._data.bloodBanks.length} banks, ${this._data.donors.length} donors`);
        } catch (e) {
            console.error('[DataStore] Supabase load failed:', e);
            this._useSupabase = false;
            this._data = createSeedData();
        }
    }

    _subscribeRealtime() {
        if (!this._sb) return;
        const tables = ['requests', 'inventory', 'alerts'];
        tables.forEach(table => {
            const channel = this._sb.channel(`public:${table}`)
                .on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
                    this._handleRealtimeEvent(table, payload);
                })
                .subscribe();
            this._channels.push(channel);
        });
        console.log('[DataStore] Realtime subscriptions active');
    }

    _handleRealtimeEvent(table, payload) {
        const mapTable = { requests: 'requests', inventory: 'inventory', alerts: 'alerts' };
        const localKey = table === 'blood_banks' ? 'bloodBanks' : table;
        const record = payload.new || payload.old;

        if (payload.eventType === 'INSERT' && this._data[localKey]) {
            this._data[localKey].push(record);
        } else if (payload.eventType === 'UPDATE' && this._data[localKey]) {
            const idx = this._data[localKey].findIndex(r => r.id === record.id);
            if (idx >= 0) this._data[localKey][idx] = record;
        } else if (payload.eventType === 'DELETE' && this._data[localKey]) {
            this._data[localKey] = this._data[localKey].filter(r => r.id !== (payload.old?.id));
        }

        this.notify(table, { type: payload.eventType, record });
    }

    _save() { if (!this._useSupabase) localStorage.setItem(STORAGE_KEY, JSON.stringify(this._data)); }
    reset() { this._data = createSeedData(); this._save(); }

    // ── Hospitals ──
    getHospitals() { return this._data.hospitals; }
    getHospital(id) { return this._data.hospitals.find(h => h.id === id); }
    async addHospital(data) {
        if (this._useSupabase) {
            const nearest = this.findNearestBloodBank(data.lat || 12.95, data.lng || 77.60);
            const row = { ...data, nearest_blood_bank_id: nearest, is_verified: true };
            const { data: inserted, error } = await this._sb.from('hospitals').insert(row).select().single();
            if (error) { console.error(error); return null; }
            this._data.hospitals.push(inserted);
            return inserted;
        }
        const h = { id: uuid(), ...data, is_verified: true, created_at: new Date().toISOString() };
        h.nearest_blood_bank_id = this.findNearestBloodBank(h.lat || 12.95, h.lng || 77.60);
        this._data.hospitals.push(h); this._save(); return h;
    }
    removeHospital(id) {
        this._data.hospitals = this._data.hospitals.filter(h => h.id !== id);
        this._data.requests = this._data.requests.filter(r => r.hospital_id !== id);
        this._data.alerts = this._data.alerts.filter(a => {
            const req = this._data.requests.find(r => r.id === a.request_id);
            return req ? req.hospital_id !== id : true;
        });
        this._save();
    }
    clearHospitalRequests(hospitalId) {
        this._data.requests = this._data.requests.filter(r => r.hospital_id !== hospitalId);
        this._save();
    }

    // ── Blood Banks ──
    getBloodBanks() { return this._data.bloodBanks; }
    getBloodBank(id) { return this._data.bloodBanks.find(b => b.id === id); }
    async addBloodBank(data) {
        if (this._useSupabase) {
            const { data: inserted, error } = await this._sb.from('blood_banks').insert(data).select().single();
            if (error) { console.error(error); return null; }
            this._data.bloodBanks.push(inserted);
            const bgs = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
            const invRows = bgs.map(bg => ({ blood_bank_id: inserted.id, blood_group: bg, units: 0 }));
            await this._sb.from('inventory').insert(invRows);
            const { data: newInv } = await this._sb.from('inventory').select('*').eq('blood_bank_id', inserted.id);
            if (newInv) this._data.inventory.push(...newInv);
            return inserted;
        }
        const bb = { id: uuid(), ...data, is_active: true, created_at: new Date().toISOString() };
        this._data.bloodBanks.push(bb);
        ['A+','A-','B+','B-','AB+','AB-','O+','O-'].forEach(bg => {
            this._data.inventory.push({ id: uuid(), blood_bank_id: bb.id, blood_group: bg, units: 0, updated_at: new Date().toISOString() });
        });
        this._save(); return bb;
    }

    // ── Inventory ──
    getInventory(bloodBankId) { return this._data.inventory.filter(i => i.blood_bank_id === bloodBankId); }
    async updateInventory(bloodBankId, bloodGroup, units) {
        if (this._useSupabase) {
            await this._sb.from('inventory').update({ units, updated_at: new Date().toISOString() }).match({ blood_bank_id: bloodBankId, blood_group: bloodGroup });
        }
        const inv = this._data.inventory.find(i => i.blood_bank_id === bloodBankId && i.blood_group === bloodGroup);
        if (inv) { inv.units = units; inv.updated_at = new Date().toISOString(); }
        this._save();
        this.notify('inventory', { blood_bank_id: bloodBankId, blood_group: bloodGroup, units });
    }

    // ── Donors ──
    getDonors() { return this._data.donors; }
    getDonor(id) { return this._data.donors.find(d => d.id === id); }
    getCurrentDonor() { return this._data.currentDonor ? this.getDonor(this._data.currentDonor) : this._data.donors[0]; }
    setCurrentDonor(id) { this._data.currentDonor = id; this._save(); }
    async updateDonor(id, data) {
        if (this._useSupabase) {
            await this._sb.from('donors').update(data).eq('id', id);
        }
        const d = this._data.donors.find(d => d.id === id);
        if (d) Object.assign(d, data);
        this._save();
    }

    // ── Requests ──
    getRequests(filter = {}) {
        let reqs = this._data.requests;
        if (filter.blood_bank_id) reqs = reqs.filter(r => r.blood_bank_id === filter.blood_bank_id);
        if (filter.hospital_id) reqs = reqs.filter(r => r.hospital_id === filter.hospital_id);
        if (filter.status) reqs = reqs.filter(r => r.status === filter.status);
        return reqs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    getRequest(id) { return this._data.requests.find(r => r.id === id); }
    async addRequest(data) {
        const req = { request_code: genRequestCode(), ...data, status: 'pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        if (this._useSupabase) {
            const { data: inserted, error } = await this._sb.from('requests').insert(req).select().single();
            if (error) { console.error(error); return null; }
            this._data.requests.unshift(inserted);
            this.notify('requests', { type: 'INSERT', record: inserted });
            return inserted;
        }
        req.id = uuid();
        this._data.requests.unshift(req); this._save();
        this.notify('requests', { type: 'INSERT', record: req });
        return req;
    }
    async updateRequest(id, data) {
        const upd = { ...data, updated_at: new Date().toISOString() };
        if (this._useSupabase) {
            await this._sb.from('requests').update(upd).eq('id', id);
        }
        const req = this._data.requests.find(r => r.id === id);
        if (req) Object.assign(req, upd);
        this._save();
        this.notify('requests', { type: 'UPDATE', record: req });
        return req;
    }

    // ── Alerts ──
    getAlerts(filter = {}) {
        let al = this._data.alerts;
        if (filter.donor_id) al = al.filter(a => a.donor_id === filter.donor_id);
        if (filter.blood_bank_id) al = al.filter(a => a.blood_bank_id === filter.blood_bank_id);
        if (filter.status) al = al.filter(a => a.status === filter.status);
        return al.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    async addAlert(data) {
        const alert = { ...data, status: 'pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
        if (this._useSupabase) {
            const { data: inserted, error } = await this._sb.from('alerts').insert(alert).select().single();
            if (error) { console.error(error); return null; }
            this._data.alerts.unshift(inserted);
            this.notify('alerts', { type: 'INSERT', record: inserted });
            return inserted;
        }
        alert.id = uuid();
        this._data.alerts.unshift(alert); this._save();
        this.notify('alerts', { type: 'INSERT', record: alert });
        return alert;
    }
    async updateAlert(id, data) {
        const upd = { ...data, updated_at: new Date().toISOString() };
        if (this._useSupabase) {
            await this._sb.from('alerts').update(upd).eq('id', id);
        }
        const al = this._data.alerts.find(a => a.id === id);
        if (al) Object.assign(al, upd);
        this._save();
        this.notify('alerts', { type: 'UPDATE', record: al });
        return al;
    }

    // ── Haversine ──
    haversine(lat1, lng1, lat2, lng2) {
        const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLng = (lng2-lng1)*Math.PI/180;
        const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
        return 2*R*Math.asin(Math.sqrt(a));
    }
    findNearestBloodBank(lat, lng) {
        let nearest = null, minDist = Infinity;
        this._data.bloodBanks.forEach(bb => { const d = this.haversine(lat, lng, bb.lat, bb.lng); if (d < minDist) { minDist = d; nearest = bb.id; } });
        return nearest;
    }

    // ── Stats ──
    getHospitalStats(hospitalId) {
        const reqs = this.getRequests({ hospital_id: hospitalId });
        return { totalRequests: reqs.length, unitsRequested: reqs.reduce((s,r) => s+r.units_required,0), fulfilled: reqs.filter(r => r.status==='completed').length, pending: reqs.filter(r => r.status==='pending').length };
    }
    getBloodBankStats(bbId) {
        const reqs = this.getRequests({ blood_bank_id: bbId });
        return { totalRequests: reqs.length, approved: reqs.filter(r => r.status==='approved').length, fulfilled: reqs.filter(r => r.status==='completed').length, pending: reqs.filter(r => r.status==='pending').length };
    }

    // ── Event System ──
    on(table, callback) {
        if (!this._listeners.has(table)) this._listeners.set(table, []);
        this._listeners.get(table).push(callback);
        return () => { const cbs = this._listeners.get(table); if (cbs) this._listeners.set(table, cbs.filter(c => c !== callback)); };
    }
    notify(table, payload) {
        const cbs = this._listeners.get(table);
        if (cbs) cbs.forEach(cb => { try { cb(payload); } catch(e) { console.error(e); } });
    }
    clearListeners() { this._listeners.clear(); }
}

// Global singleton
const store = new DataStore();
window.BloodBridgeData = store;
export default store;
