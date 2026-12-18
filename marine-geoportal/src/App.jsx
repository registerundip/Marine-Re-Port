import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, ZoomControl, useMap, GeoJSON } from 'react-leaflet';
import { 
  Filter, Database, X, Check, Menu, Plus, LogOut, User, 
  Globe, Moon, Sun, Mail, MessageCircle, Trash2, Search, Layers, Send, Map as MapIcon, CheckSquare, Upload, RefreshCw, MapPin, Shapes, RotateCcw, ChevronDown, Calendar
} from 'lucide-react'; 
import { Instagram } from 'lucide-brands';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const API_URL = '/api/stations';

const formatImageUrl = (url) => {
  if (!url || typeof url !== 'string') return 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&q=80';
  const trimmed = url.trim();
  if (trimmed.includes('drive.google.com') || trimmed.includes('googleusercontent.com')) {
    const match = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }
  }
  return trimmed || 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&q=80';
};

// Helper normalisasi kategori (mendukung data lama berupa string maupun data baru berupa array)
const getStationCategories = (station) => {
  if (Array.isArray(station.categories) && station.categories.length > 0) return station.categories;
  if (Array.isArray(station.category) && station.category.length > 0) return station.category;
  if (typeof station.category === 'string' && station.category.trim() !== '') return [station.category.trim()];
  return [];
};

function MapResizer({ isSidebarOpen }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [map, isSidebarOpen]);
  return null;
}

const categories = [
  "Tide", "Sediment", "Ocean Waves", "Marine Pollution",
  "Fishery", "Ecology And Biota", "Chemistry",
  "Climatology And Meteorology Atmosphere", "Disaster Mitigation", "Ocean Current"
];

const dataTypes = ["Data Mentah", "Data Olahan", "Peta", "Jurnal"];
const geometryTypes = ["point", "geojson"];

const BASEMAPS = {
  satellite: {
    name: 'Satelit',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery'
  },
  osm: {
    name: 'OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  }
};

const WORLD_BOUNDS = [
  [-90, -180],
  [90, 180]
];

const dict = {
  id: {
    title: "Register Geoportal (Re-Port)", dashboard: "Dasbor", stations: "Peta",
    adminLogin: "Login Admin", logout: "Keluar", addData: "Tambah Data Peta",
    aboutTitle: "Tentang Register Geoportal (Re-Port)", aboutSub: "Platform Pemantauan Oseanografi Interaktif",
    aboutDesc: "Register Geoportal (Re-port) merupakan sebuah portal yang memuat data mengenai informasi geospasial kelautan yang dirancang oleh Register Undip sebagai bahan pembelajaran dan edukasi mahasiswa mengenai penginderaan jauh dan sistem informasi geografi dalam lingkup kelautan.",
    contactUs: "Hubungi Kami", filterTitle: "Filter Data Peta", showing: "Menampilkan", activeSpots: "data aktif",
    mapCategory: "Kategori Pemetaan", dataTypeFilter: "Data Tersedia", geometryFilter: "Tipe Spasial",
    geomPoint: "Titik (Point)", geomGeoJson: "Poligon / Area (GeoJSON)", resetFilter: "Reset",
    selectAll: "Pilih Semua", clearAll: "Kosongkan",
    fullMeta: "Lihat Metadata Penuh",
    modalAddTitle: "Input Data Peta Baru", saveBtn: "Simpan & Tampilkan Peta",
    nameLabel: "Nama Data / Proyek Peta", yearLabel: "Tahun Data",
    spatialInputMode: "Bentuk Data Spasial (Pilih Salah Satu)",
    modePointLabel: "Titik Koordinat (Lat / Lng)", modePolygonLabel: "Area / Poligon (GeoJSON)",
    lat: "Latitude", lng: "Longitude",
    category: "Kategori (Bisa Pilih Lebih dari 1)", owner: "Pengelola Data", desc: "Deskripsi Peta", photo: "Link Foto/Lampiran Peta (URL GDrive)",
    geoJsonLabel: "Format GeoJSON (Poligon / MultiPolygon / FeatureCollection)",
    availableData: "Jenis Data Tersedia", reqDataTypes: "Pilih Jenis Data yang Diminta",
    loginSuccess: "Login Berhasil! Mode Administrator Diaktifkan.", loginFail: "Akses Ditolak: Username atau Password salah!",
    saveSuccess: "Berhasil! Data peta tersimpan ke database server.", deleteBtn: "Hapus Data Peta",
    deleteConfirm: "Apakah Anda yakin ingin menghapus data peta ini?", deleteSuccess: "Data peta berhasil dihapus dari database.",
    searchPlaceholder: "Cari nama / tahun data...",
    basemapTitle: "Mode Peta", satellitelayer: "Satelit", osmlayer: "OSM",
    requestDataBtn: "Minta Akses Data Ini", requestModalTitle: "Form Permintaan Akses Data Geospasial",
    reqName: "Nama Lengkap", reqInst: "Instansi / Universitas / Organisasi", reqEmail: "Email Resmi",
    reqYear: "Tahun Data yang Diminta",
    reqPurpose: "Tujuan Penggunaan Data", reqDataSelect: "Judul Data Peta yang Diminta",
    sendReqWhatsapp: "Kirim via WhatsApp", sendReqEmail: "Kirim via Email",
    uploadDataBtn: "Form Pengajuan Upload Data", uploadModalTitle: "Form Pengajuan Upload Data",
    uploadDataName: "Judul Data yang Diupload", uploadLink: "Link File / GDrive Data Anda",
    uploadDesc: "Deskripsi Singkat / Abstrak"
  },
  en: {
    title: "Register Geoportal (Re-Port)", dashboard: "Dashboard", stations: "Map",
    adminLogin: "Admin Login", logout: "Logout", addData: "Add Map Data",
    aboutTitle: "About Register Geoportal (Re-Port)", aboutSub: "Interactive Oceanographic Monitoring Platform",
    aboutDesc: "Register Geoportal (Re-port) is a portal containing data on marine geospatial information designed by Register Undip as learning and educational material for students regarding remote sensing and geographic information systems within the marine scope.",
    contactUs: "Contact Us", filterTitle: "Map Data Filter", showing: "Showing", activeSpots: "active datasets",
    mapCategory: "Mapping Category", dataTypeFilter: "Available Data", geometryFilter: "Spatial Type",
    geomPoint: "Point Marker", geomGeoJson: "Polygon / Area (GeoJSON)", resetFilter: "Reset",
    selectAll: "Select All", clearAll: "Clear",
    fullMeta: "View Full Metadata",
    modalAddTitle: "Input New Map Data", saveBtn: "Save & Display Map",
    nameLabel: "Map Data / Project Name", yearLabel: "Data Year",
    spatialInputMode: "Spatial Geometry Input (Choose One)",
    modePointLabel: "Point Coordinates (Lat / Lng)", modePolygonLabel: "Area / Polygon (GeoJSON)",
    lat: "Latitude", lng: "Longitude",
    category: "Category (Multiple Selection Allowed)", owner: "Data Manager", desc: "Map Description", photo: "Photo/Attachment Link (GDrive URL)",
    geoJsonLabel: "GeoJSON Format (Polygon / MultiPolygon / FeatureCollection)",
    availableData: "Available Data Types", reqDataTypes: "Requested Data Types",
    loginSuccess: "Login Successful! Administrator Mode Activated.", loginFail: "Access Denied: Incorrect Username or Password!",
    saveSuccess: "Success! Map data safely stored to server database.", deleteBtn: "Delete Map Data",
    deleteConfirm: "Are you sure you want to delete this map data?", deleteSuccess: "Map data deleted from database.",
    searchPlaceholder: "Search name / year...",
    basemapTitle: "Map Mode", satellitelayer: "Satellite", osmlayer: "OSM",
    requestDataBtn: "Request Access to Data", requestModalTitle: "Geospatial Data Access Request Form",
    reqName: "Full Name", reqInst: "Institution / University / Organization", reqEmail: "Official Email",
    reqYear: "Requested Data Year",
    reqPurpose: "Purpose of Data Request", reqDataSelect: "Requested Map Dataset Title",
    sendReqWhatsapp: "Send via WhatsApp", sendReqEmail: "Send via Email",
    uploadDataBtn: "Upload Data Request Form", uploadModalTitle: "Data Upload Request Form",
    uploadDataName: "Uploaded Data Title", uploadLink: "Your File / GDrive Link",
    uploadDesc: "Short Description / Abstract"
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDark, setIsDark] = useState(false);
  const [lang, setLang] = useState('id');
  const t = dict[lang];

  // STATE FILTER
  const [activeFilters, setActiveFilters] = useState(categories);
  const [activeDataTypes, setActiveDataTypes] = useState(dataTypes);
  const [activeGeometryTypes, setActiveGeometryTypes] = useState(geometryTypes);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentBasemap, setCurrentBasemap] = useState('satellite');

  // STATE DROPDOWN / ACCORDION FILTER SIDEBAR
  const [openFilterSections, setOpenFilterSections] = useState({
    geometry: true,
    dataType: true,
    category: false
  });

  const toggleFilterSection = (sectionKey) => {
    setOpenFilterSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };
  
  const [modalData, setModalData] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stations, setStations] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [dbError, setDbError] = useState(null);
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  // FORM TAMBAH DATA (ADMIN): Tahun & Kategori dikosongkan secara default
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [spatialInputType, setSpatialInputType] = useState('point'); // 'point' | 'geojson'
  const [formData, setFormData] = useState({
    name: '', year: '', lat: '', lng: '', categories: [], owner: '', description: '', method: 'Sensor Lapangan', status: 'Aktif', imageUrl: '', availableDataTypes: [], geoJson: ''
  });

  // FORM PERMINTAAN DATA (USER)
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestMapData, setRequestMapData] = useState(null);
  const [requestForm, setRequestForm] = useState({
    name: '', inst: '', email: '', year: '', purpose: '', selectedData: '', requestedTypes: []
  });

  // FORM UPLOAD DATA (USER): Tahun & Kategori dikosongkan secara default
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: '', inst: '', email: '', title: '', year: '', categories: [], types: [], link: '', description: ''
  });

  const fetchStationsFromServer = async () => {
    setIsSyncing(true);
    setDbError(null);
    try {
      const res = await fetch(`${API_URL}?t=${Date.now()}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      
      const list = Array.isArray(raw) ? raw : (raw.data || raw.stations || []);
      setStations(list);
      localStorage.setItem('marineGeoportalData', JSON.stringify(list));
    } catch (err) {
      console.error('Error sinkronisasi database:', err);
      setDbError(err.message);
      const savedData = localStorage.getItem('marineGeoportalData');
      if (savedData) {
        setStations(JSON.parse(savedData));
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchStationsFromServer();
  }, []);

  useEffect(() => { if (activeTab === 'stations') setIsSidebarOpen(false); }, [activeTab]);

  const toggleFilter = (category) => {
    setActiveFilters(prev => prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]);
  };

  const toggleDataTypeFilter = (type) => {
    setActiveDataTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  const toggleGeometryFilter = (geomType) => {
    setActiveGeometryTypes(prev => prev.includes(geomType) ? prev.filter(g => g !== geomType) : [...prev, geomType]);
  };

  const resetAllFilters = () => {
    setActiveFilters(categories);
    setActiveDataTypes(dataTypes);
    setActiveGeometryTypes(geometryTypes);
    setSearchQuery('');
  };

  const isFilterModified = 
    activeFilters.length !== categories.length || 
    activeDataTypes.length !== dataTypes.length || 
    activeGeometryTypes.length !== geometryTypes.length || 
    searchQuery.trim() !== '';

  const filteredData = stations.filter(d => {
    const hasGeoJson = Boolean(d.geoJson && typeof d.geoJson === 'string' && d.geoJson.trim() !== '');
    const hasPoint = d.lat != null && d.lng != null && !isNaN(Number(d.lat)) && !isNaN(Number(d.lng));
    
    if (!hasGeoJson && !hasPoint) return false;

    // 1. Pencarian Nama atau Tahun
    const q = searchQuery.toLowerCase().trim();
    const matchSearch = q === '' || 
      (d.name && d.name.toLowerCase().includes(q)) || 
      (d.year && String(d.year).toLowerCase().includes(q));
    if (!matchSearch) return false;

    // 2. Filter Multiple Category (jika memilih salah 1 kategori milik data tersebut, tetap muncul)
    const itemCats = getStationCategories(d);
    const matchCat = itemCats.some(cat => activeFilters.includes(cat));
    if (!matchCat) return false;

    // 3. Filter Tipe Spasial (GeoJSON vs Point)
    const itemGeomType = hasGeoJson ? 'geojson' : 'point';
    const matchGeom = activeGeometryTypes.includes(itemGeomType);
    if (!matchGeom) return false;

    // 4. Filter Data Tersedia
    const itemTypes = Array.isArray(d.availableDataTypes) ? d.availableDataTypes : [];
    const matchDataType = itemTypes.length === 0 
      ? activeDataTypes.length === dataTypes.length 
      : itemTypes.some(t => activeDataTypes.includes(t));
    if (!matchDataType) return false;

    return true;
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (type) => {
    setFormData(prev => {
      if (prev.availableDataTypes.includes(type)) return { ...prev, availableDataTypes: prev.availableDataTypes.filter(t => t !== type) };
      return { ...prev, availableDataTypes: [...prev.availableDataTypes, type] };
    });
  };

  const handleAdminCategoryToggle = (cat) => {
    setFormData(prev => {
      const exists = prev.categories.includes(cat);
      return {
        ...prev,
        categories: exists ? prev.categories.filter(c => c !== cat) : [...prev.categories, cat]
      };
    });
  };

  const handleUploadCategoryToggle = (cat) => {
    setUploadForm(prev => {
      const exists = prev.categories.includes(cat);
      return {
        ...prev,
        categories: exists ? prev.categories.filter(c => c !== cat) : [...prev.categories, cat]
      };
    });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === 'dbase') {
      setIsAdmin(true); setIsLoginModalOpen(false); setLoginForm({ username: '', password: '' });
      alert(t.loginSuccess);
    } else alert(t.loginFail);
  };
  const handleLogout = () => { setIsAdmin(false); };

  const handleAddStation = async (e) => {
    e.preventDefault();

    if (formData.categories.length === 0) {
      alert('Pilih minimal satu kategori pemetaan!');
      return;
    }

    let finalLat = null;
    let finalLng = null;
    let finalGeoJson = '';

    if (spatialInputType === 'point') {
      if (formData.lat === '' || formData.lng === '' || isNaN(parseFloat(formData.lat)) || isNaN(parseFloat(formData.lng))) {
        alert('Latitude dan Longitude wajib diisi untuk mode Titik (Point)!');
        return;
      }
      finalLat = parseFloat(formData.lat);
      finalLng = parseFloat(formData.lng);
    } else {
      if (!formData.geoJson || formData.geoJson.trim() === '') {
        alert('Kode GeoJSON wajib diisi untuk mode Poligon / Area!');
        return;
      }
      try {
        const parsed = JSON.parse(formData.geoJson);
        finalGeoJson = formData.geoJson.trim();
        const bounds = L.geoJSON(parsed).getBounds();
        if (bounds.isValid()) {
          const center = bounds.getCenter();
          finalLat = Number(center.lat.toFixed(6));
          finalLng = Number(center.lng.toFixed(6));
        }
      } catch (err) {
        alert('Format GeoJSON tidak valid! Pastikan struktur JSON benar.');
        return;
      }
    }

    const processedImageUrl = formatImageUrl(formData.imageUrl);
    const newStation = { 
      id: Date.now(), 
      name: formData.name,
      year: formData.year,
      lat: finalLat, 
      lng: finalLng, 
      category: formData.categories[0],
      categories: formData.categories,
      owner: formData.owner,
      description: formData.description,
      method: formData.method,
      status: formData.status,
      imageUrl: processedImageUrl,
      availableDataTypes: formData.availableDataTypes,
      geoJson: finalGeoJson
    };

    try {
      const res = await fetch(API_URL, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(newStation)
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Status ${res.status}: ${errText}`);
      }
      await fetchStationsFromServer();
      alert(t.saveSuccess);
      setIsAddModalOpen(false);
      setSpatialInputType('point');
      setFormData({ name: '', year: '', lat: '', lng: '', categories: [], owner: '', description: '', method: 'Sensor Lapangan', status: 'Aktif', imageUrl: '', availableDataTypes: [], geoJson: '' });
      setActiveTab('stations');
    } catch (err) { 
      alert(`Gagal menyimpan ke server database!\nDetail: ${err.message}`);
      console.error(err);
    }
  };

  const handleDeleteStation = async (stationObj) => {
    if (!window.confirm(t.deleteConfirm)) return;
    const targetId = stationObj._id || stationObj.id;

    try { 
      const res = await fetch(`${API_URL}?id=${targetId}`, { method: 'DELETE' });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Status ${res.status}: ${errText}`);
      }
      if (modalData && (modalData._id === targetId || modalData.id === targetId)) setModalData(null);
      await fetchStationsFromServer();
      alert(t.deleteSuccess);
    } catch (err) { 
      alert(`Gagal menghapus di server!\nDetail: ${err.message}`);
      console.error(err); 
    }
  };

  const openRequestModal = (mapObj) => {
    setRequestForm(prev => ({ 
      ...prev, 
      selectedData: mapObj.name, 
      year: mapObj.year ? String(mapObj.year) : '',
      requestedTypes: [] 
    }));
    setRequestMapData(mapObj);
    setIsRequestModalOpen(true);
    setModalData(null); 
  };

  const handleSendRequestWhatsApp = (e) => {
    e.preventDefault();
    const text = encodeURIComponent(`Halo Admin Register Undip, saya ingin mengajukan permintaan akses data geospasial kelautan:\n\n*Nama:* ${requestForm.name}\n*Instansi:* ${requestForm.inst}\n*Email:* ${requestForm.email}\n*Data Peta:* ${requestForm.selectedData}\n*Tahun Data:* ${requestForm.year || '-'}\n*Jenis Data:* ${requestForm.requestedTypes.length > 0 ? requestForm.requestedTypes.join(', ') : '-'}\n*Tujuan Penggunaan:* ${requestForm.purpose}`);
    const waUrl = `https://wa.me/6283865131284?text=${text}`;
    const newWindow = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') window.location.href = waUrl;
    setIsRequestModalOpen(false);
  };
    const handleSendRequestEmail = () => {
    const subject = encodeURIComponent(`[Permintaan Akses Data] - ${requestForm.selectedData}`);
    const body = encodeURIComponent(
      `Yth. Tim Register Undip,\n\nSaya bermaksud mengajukan permintaan akses data geospasial dengan rincian:\n\nNama: ${requestForm.name}\nInstansi: ${requestForm.inst}\nEmail: ${requestForm.email}\nData Peta: ${requestForm.selectedData}\nTahun Data: ${requestForm.year || '-'}\nJenis Data: ${requestForm.requestedTypes.length > 0 ? requestForm.requestedTypes.join(', ') : '-'}\nTujuan Penggunaan: ${requestForm.purpose}\n\nTerima kasih.`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=registerundip@gmail.com&su=${subject}&body=${body}`;
    const newWindow = window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') window.location.href = gmailUrl;
    setIsRequestModalOpen(false);
  };


    const handleSendRequestWhatsApp = (e) => {
    e.preventDefault();
    const text = encodeURIComponent(`Halo Admin Register Undip, saya ingin mengajukan permintaan akses data geospasial kelautan:\n\n*Nama:* ${requestForm.name}\n*Instansi:* ${requestForm.inst}\n*Email:* ${requestForm.email}\n*Data Peta:* ${requestForm.selectedData}\n*Tahun Data:* ${requestForm.year || '-'}\n*Jenis Data:* ${requestForm.requestedTypes.length > 0 ? requestForm.requestedTypes.join(', ') : '-'}\n*Tujuan Penggunaan:* ${requestForm.purpose}`);
    const waUrl = `https://wa.me/6283865131284?text=${text}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setIsRequestModalOpen(false);
  };

  const handleSendRequestEmail = () => {
    const subject = encodeURIComponent(`[Permintaan Akses Data] - ${requestForm.selectedData}`);
    const body = encodeURIComponent(`Yth. Tim Register Undip,\n\nSaya bermaksud mengajukan permintaan akses data geospasial dengan rincian:\n\nNama: ${requestForm.name}\nInstansi: ${requestForm.inst}\nEmail: ${requestForm.email}\nData Peta: ${requestForm.selectedData}\nTahun Data: ${requestForm.year || '-'}\nJenis Data: ${requestForm.requestedTypes.length > 0 ? requestForm.requestedTypes.join(', ') : '-'}\nTujuan Penggunaan: ${requestForm.purpose}\n\nTerima kasih.`);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=registerundip@gmail.com&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    setIsRequestModalOpen(false);
  };

  const handleSendUploadWhatsApp = (e) => {
    e.preventDefault();
    if (uploadForm.categories.length === 0) {
      alert('Pilih minimal satu kategori pemetaan!');
      return;
    }
    const catList = uploadForm.categories.join(', ');
    const text = encodeURIComponent(`Halo Admin Register Undip, saya ingin mengajukan publikasi/upload data ke Register Geoportal:\n\n*Nama:* ${uploadForm.name}\n*Instansi:* ${uploadForm.inst}\n*Email:* ${uploadForm.email}\n*Judul Data:* ${uploadForm.title}\n*Tahun Data:* ${uploadForm.year || '-'}\n*Kategori:* ${catList}\n*Jenis Data:* ${uploadForm.types.length > 0 ? uploadForm.types.join(', ') : '-'}\n*Link File / GDrive:* ${uploadForm.link}\n*Deskripsi Singkat:* ${uploadForm.description}`);
    const waUrl = `https://wa.me/6283865131284?text=${text}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setIsUploadModalOpen(false);
  };

  const handleSendUploadEmail = () => {
    if (uploadForm.categories.length === 0) {
      alert('Pilih minimal satu kategori pemetaan!');
      return;
    }
    const catList = uploadForm.categories.join(', ');
    const subject = encodeURIComponent(`[Pengajuan Upload Data] - ${uploadForm.title}`);
    const body = encodeURIComponent(`Yth. Tim Register Undip,\n\nSaya bermaksud mengajukan upload/publikasi data geospasial dengan rincian:\n\nNama: ${uploadForm.name}\nInstansi: ${uploadForm.inst}\nEmail: ${uploadForm.email}\nJudul Data: ${uploadForm.title}\nTahun Data: ${uploadForm.year || '-'}\nKategori: ${catList}\nJenis Data: ${uploadForm.types.length > 0 ? uploadForm.types.join(', ') : '-'}\nLink File / GDrive: ${uploadForm.link}\nDeskripsi Singkat: ${uploadForm.description}\n\nMohon direview dan dipublikasikan. Terima kasih.`);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=registerundip@gmail.com&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    setIsUploadModalOpen(false);
  };


  const theme = {
    bgApp: isDark ? 'bg-slate-950' : 'bg-slate-50',
    textMain: isDark ? 'text-slate-100' : 'text-slate-800',
    bgNav: isDark ? 'bg-slate-950/90 border-slate-800 backdrop-blur-md' : 'bg-white/95 border-slate-200/80 backdrop-blur-md',
    bgCard: isDark ? 'bg-slate-900/90 border-slate-800 text-slate-200 backdrop-blur-md' : 'bg-white/95 border-slate-200/80 text-slate-700 shadow-lg shadow-blue-500/5 backdrop-blur-md',
    bgSidebar: isDark ? 'bg-slate-900/95 border-slate-800 backdrop-blur-md' : 'bg-white/95 border-slate-200/80 backdrop-blur-md shadow-2xl',
    bgFilterItem: isDark ? 'bg-slate-800/80 border-slate-700 hover:bg-slate-700' : 'bg-slate-50 border-slate-200/80 hover:bg-blue-50/50',
    bgAccordion: isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/90 border-slate-200/90',
    bgAccordionHeader: isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100/80',
    textMuted: isDark ? 'text-slate-400' : 'text-slate-500',
    pillContainer: isDark ? 'bg-slate-800/90 border border-slate-700' : 'bg-slate-200/80 border border-slate-300/60',
    pillInactive: isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900',
  };

  const renderPopupContent = (data) => {
    const itemCats = getStationCategories(data);
    return (
      <div className={`w-56 sm:w-64 ${isDark ? 'bg-slate-900 text-white' : 'bg-white'}`}>
        <div className="mb-2 sm:mb-3 relative">
          <img src={formatImageUrl(data.imageUrl)} alt={data.name} className="w-full h-28 sm:h-36 object-cover rounded-t-xl"
            onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&q=80"; }} />
          <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-1">
            {itemCats.slice(0, 2).map(cat => (
              <span key={cat} className="px-2 py-0.5 bg-white/95 text-blue-700 text-[8px] sm:text-[9px] font-extrabold uppercase rounded-md shadow-sm truncate max-w-[140px] leading-tight">
                {cat}
              </span>
            ))}
            {itemCats.length > 2 && (
              <span className="px-1.5 py-0.5 bg-blue-600 text-white text-[8px] font-extrabold rounded-md shadow-sm leading-tight">
                +{itemCats.length - 2}
              </span>
            )}
          </div>
          {data.year && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-slate-900/85 text-white text-[9px] font-bold rounded-md backdrop-blur-xs">
              {data.year}
            </span>
          )}
        </div>
        <div className="px-3 pb-3 flex flex-col gap-2">
          <h4 className="font-bold text-xs sm:text-[14px] leading-snug">{data.name}</h4>
          <button onClick={() => setModalData(data)} className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2 rounded-xl transition-colors shadow-md">{t.fullMeta}</button>
          {isAdmin && (
            <button onClick={() => handleDeleteStation(data)} className="w-full bg-red-500/10 hover:bg-red-600 text-red-600 hover:text-white border border-red-500/30 text-xs font-bold py-1.5 rounded-xl transition-colors flex items-center justify-center gap-1.5">
              <Trash2 size={13} /> {t.deleteBtn}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-[100dvh] w-screen overflow-hidden font-sans transition-colors duration-300 ${theme.bgApp} ${theme.textMain}`}>
      {/* HEADER */}
      <header className={`${theme.bgNav} border-b px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col md:grid md:grid-cols-3 gap-2 md:gap-4 items-center z-[1000] shadow-sm w-full shrink-0 transition-colors duration-300`}>
        <div className="flex items-center justify-center md:justify-start gap-2.5 shrink-0">
          <img src="/logo.png" alt="Register Undip Logo" className="w-7 h-7 sm:w-9 sm:h-9 object-contain drop-shadow-sm" />
          <h1 className="text-base sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-500 bg-clip-text text-transparent">
            {t.title}
          </h1>
        </div>

        <div className="flex items-center justify-between md:justify-center w-full gap-2">
          <div className={`flex flex-1 md:flex-initial p-1 rounded-xl text-xs font-bold gap-1 transition-colors duration-300 ${theme.pillContainer}`}>
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className={`flex-1 md:flex-initial px-5 sm:px-7 py-1.5 rounded-lg transition text-center ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : theme.pillInactive}`}
            >
              {t.dashboard}
            </button>
            <button 
              onClick={() => setActiveTab('stations')} 
              className={`flex-1 md:flex-initial px-5 sm:px-7 py-1.5 rounded-lg transition text-center ${activeTab === 'stations' ? 'bg-blue-600 text-white shadow-md' : theme.pillInactive}`}
            >
              {t.stations}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border font-bold text-xs ${theme.bgCard} hover:border-blue-500 transition`}>
              <Globe size={13} className="text-blue-500" /> {lang.toUpperCase()}
            </button>
            <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-xl border ${theme.bgCard} hover:text-blue-500 transition`}>
              {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-slate-600" />}
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center justify-end gap-2 shrink-0">
          <button onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${theme.bgCard} hover:border-blue-500 transition`}>
            <Globe size={14} className="text-blue-500" /> {lang.toUpperCase()}
          </button>
          <button onClick={() => setIsDark(!isDark)} className={`p-2 rounded-xl border ${theme.bgCard} hover:text-blue-500 transition`}>
            {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative w-full h-full">
        {activeTab === 'dashboard' && (
          <div className="relative flex-1 w-full h-full overflow-y-auto">
            <div className={`fixed inset-0 w-screen h-screen z-0 pointer-events-none filter saturate-150 transition-opacity duration-300 ${isDark ? 'opacity-20' : 'opacity-35'}`}>
              <MapContainer 
                center={[-2.5, 118.0]} 
                zoom={5} 
                zoomControl={false} 
                dragging={false} 
                scrollWheelZoom={false} 
                doubleClickZoom={false} 
                touchZoom={false} 
                attributionControl={false}
                className="w-full h-full"
                style={{ width: '100vw', height: '100vh' }}
              >
                <TileLayer url={BASEMAPS.satellite.url} />
              </MapContainer>
            </div>
            
            <div className="relative z-10 px-4 sm:px-8 md:px-12 py-8 sm:py-12 flex flex-col items-center">
              <div className="max-w-4xl w-full text-center mb-10 sm:mb-14">
                <div className={`inline-flex items-center justify-center mb-5 p-4 rounded-3xl shadow-xl border backdrop-blur-md transition-colors duration-300 ${isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-white/95 border-slate-200/80'}`}>
                   <img src="/logo.png" alt="Logo Large" className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md" />
                </div>
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold py-1.5 leading-normal tracking-tight bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-500 bg-clip-text text-transparent">
                  {t.aboutTitle}
                </h1>
                <p className={`text-sm sm:text-lg font-medium mt-1 ${theme.textMuted}`}>{t.aboutSub}</p>
                
                <div className={`mt-6 sm:mt-8 p-5 sm:p-8 rounded-3xl ${theme.bgCard} shadow-xl border text-center sm:text-left leading-relaxed text-xs sm:text-base md:text-lg max-w-full`}>
                  <p className="break-words">{t.aboutDesc}</p>
                </div>
              </div>

              <div className="max-w-4xl w-full pb-12">
                <h2 className="text-lg sm:text-2xl font-bold mb-6 text-center">{t.contactUs}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
                  <a href="mailto:registerundip@gmail.com" className={`p-5 sm:p-6 rounded-2xl border flex flex-col items-center justify-center gap-3 text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition-all hover:border-blue-500 ${theme.bgCard}`}>
                    <div className={`p-3.5 sm:p-4 rounded-2xl text-blue-600 ${isDark ? 'bg-blue-900/40' : 'bg-blue-100'}`}><Mail size={24} className="sm:w-7 sm:h-7" /></div>
                    <div><h3 className="font-bold text-sm sm:text-base">Email</h3><p className={`text-xs sm:text-sm mt-1 break-all ${theme.textMuted}`}>registerundip@gmail.com</p></div>
                  </a>
                  <a href="https://instagram.com/register_undip" target="_blank" rel="noreferrer" className={`p-5 sm:p-6 rounded-2xl border flex flex-col items-center justify-center gap-3 text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition-all hover:border-pink-500 ${theme.bgCard}`}>
                    <div className={`p-3.5 sm:p-4 rounded-2xl text-pink-600 ${isDark ? 'bg-pink-900/40' : 'bg-pink-100'}`}><Instagram size={24} className="sm:w-7 sm:h-7" /></div>
                    <div><h3 className="font-bold text-sm sm:text-base">Instagram</h3><p className={`text-xs sm:text-sm mt-1 ${theme.textMuted}`}>@register_undip</p></div>
                  </a>
                  <a href="https://wa.me/6283865131284" target="_blank" rel="noreferrer" className={`p-5 sm:p-6 rounded-2xl border flex flex-col items-center justify-center gap-3 text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition-all hover:border-green-500 ${theme.bgCard}`}>
                    <div className={`p-3.5 sm:p-4 rounded-2xl text-green-600 ${isDark ? 'bg-green-900/40' : 'bg-green-100'}`}><MessageCircle size={24} className="sm:w-7 sm:h-7" /></div>
                    <div><h3 className="font-bold text-sm sm:text-base">WhatsApp</h3><p className={`text-xs sm:text-sm mt-1 ${theme.textMuted}`}>083865131284 (Dava)</p></div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stations' && (
          <div className="relative w-full h-full overflow-hidden">
            {isSidebarOpen && (
              <div 
                onClick={() => setIsSidebarOpen(false)} 
                className="md:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[1999]"
              />
            )}
            
            <aside className={`fixed md:absolute top-0 bottom-0 left-0 z-[2500] w-72 sm:w-80 flex flex-col shadow-2xl shrink-0 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${theme.bgSidebar}`}>
              <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className="flex items-center gap-2">
                  <Filter size={18} className="text-blue-500" />
                  <h2 className="font-bold text-base sm:text-lg">{t.filterTitle}</h2>
                </div>
                <div className="flex items-center gap-1">
                  {isFilterModified && (
                    <button 
                      onClick={resetAllFilters} 
                      title="Reset Semua Filter"
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition ${isDark ? 'bg-slate-800 text-amber-400 hover:bg-slate-700' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
                    >
                      <RotateCcw size={11} /> {t.resetFilter}
                    </button>
                  )}
                  <button 
                    onClick={fetchStationsFromServer} 
                    title="Sinkronisasi Database"
                    className={`p-1.5 rounded-xl transition ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'} text-blue-500 ${isSyncing ? 'animate-spin' : ''}`}
                  >
                    <RefreshCw size={16}/>
                  </button>
                  <button onClick={() => setIsSidebarOpen(false)} className={`p-1.5 rounded-xl transition ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'} text-slate-500`}><X size={18}/></button>
                </div>
              </div>

              {dbError && (
                <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 text-[11px]">
                  Koneksi DB: {dbError} (Mode Offline)
                </div>
              )}

              <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-3">
                {/* 1. PENCARIAN NAMA / TAHUN */}
                <div className="relative flex items-center mb-1">
                  <Search size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
                  <input 
                    type="text" 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                    placeholder={t.searchPlaceholder} 
                    className={`w-full pl-9 pr-8 py-2.5 text-xs sm:text-sm rounded-xl border placeholder:text-slate-400 focus:placeholder:text-transparent focus:outline-none focus:border-blue-500 transition ${isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-100/80 border-slate-200 text-slate-800'}`} 
                  />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600"><X size={14} /></button>}
                </div>

                {/* 2. DROP BAR: TIPE SPASIAL (POINT / GEOJSON) */}
                <div className={`rounded-2xl border overflow-hidden transition-colors ${theme.bgAccordion}`}>
                  <button
                    type="button"
                    onClick={() => toggleFilterSection('geometry')}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between transition-colors ${theme.bgAccordionHeader}`}
                  >
                    <div className="flex items-center gap-2">
                      <Shapes size={14} className="text-cyan-500" />
                      <span className="text-xs font-bold tracking-wide">{t.geometryFilter}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isDark ? 'bg-cyan-500/15 text-cyan-400' : 'bg-cyan-100 text-cyan-700'}`}>
                        {activeGeometryTypes.length}/{geometryTypes.length}
                      </span>
                      <ChevronDown size={15} className={`${theme.textMuted} transition-transform duration-200 ${openFilterSections.geometry ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {openFilterSections.geometry && (
                    <div className={`p-3 pt-2 border-t ${isDark ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => toggleGeometryFilter('point')} 
                          className={`flex items-center justify-between px-2.5 py-2 rounded-xl border-2 transition-all ${activeGeometryTypes.includes('point') ? 'bg-cyan-500/10 border-cyan-500' : theme.bgFilterItem}`}
                        >
                          <span className={`flex items-center gap-1 text-[11px] font-semibold ${activeGeometryTypes.includes('point') ? 'text-cyan-500' : theme.textMuted}`}>
                            <MapPin size={12} className="shrink-0" /> {t.geomPoint}
                          </span>
                          <div className={`w-4 h-4 shrink-0 rounded-md flex items-center justify-center transition-colors ${activeGeometryTypes.includes('point') ? 'bg-cyan-500' : (isDark ? 'bg-slate-700' : 'bg-slate-200')}`}>
                            {activeGeometryTypes.includes('point') && <Check size={10} strokeWidth={3} className="text-white" />}
                          </div>
                        </button>

                        <button 
                          onClick={() => toggleGeometryFilter('geojson')} 
                          className={`flex items-center justify-between px-2.5 py-2 rounded-xl border-2 transition-all ${activeGeometryTypes.includes('geojson') ? 'bg-cyan-500/10 border-cyan-500' : theme.bgFilterItem}`}
                        >
                          <span className={`flex items-center gap-1 text-[11px] font-semibold ${activeGeometryTypes.includes('geojson') ? 'text-cyan-500' : theme.textMuted}`}>
                            <Shapes size={12} className="shrink-0" /> GeoJSON
                          </span>
                          <div className={`w-4 h-4 shrink-0 rounded-md flex items-center justify-center transition-colors ${activeGeometryTypes.includes('geojson') ? 'bg-cyan-500' : (isDark ? 'bg-slate-700' : 'bg-slate-200')}`}>
                            {activeGeometryTypes.includes('geojson') && <Check size={10} strokeWidth={3} className="text-white" />}
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. DROP BAR: DATA TERSEDIA */}
                <div className={`rounded-2xl border overflow-hidden transition-colors ${theme.bgAccordion}`}>
                  <button
                    type="button"
                    onClick={() => toggleFilterSection('dataType')}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between transition-colors ${theme.bgAccordionHeader}`}
                  >
                    <div className="flex items-center gap-2">
                      <CheckSquare size={14} className="text-teal-500" />
                      <span className="text-xs font-bold tracking-wide">{t.dataTypeFilter}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isDark ? 'bg-teal-500/15 text-teal-400' : 'bg-teal-100 text-teal-700'}`}>
                        {activeDataTypes.length}/{dataTypes.length}
                      </span>
                      <ChevronDown size={15} className={`${theme.textMuted} transition-transform duration-200 ${openFilterSections.dataType ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {openFilterSections.dataType && (
                    <div className={`p-3 pt-2 border-t ${isDark ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
                      <div className="grid grid-cols-2 gap-2">
                        {dataTypes.map(type => {
                          const isActive = activeDataTypes.includes(type);
                          return (
                            <button 
                              key={type} 
                              onClick={() => toggleDataTypeFilter(type)} 
                              className={`flex items-center justify-between px-2.5 py-2 rounded-xl border-2 transition-all ${isActive ? 'bg-teal-500/10 border-teal-500' : theme.bgFilterItem}`}
                            >
                              <span className={`text-[11px] font-semibold text-left leading-tight pr-1 ${isActive ? 'text-teal-500' : theme.textMuted}`}>{type}</span>
                              <div className={`w-4 h-4 shrink-0 rounded-md flex items-center justify-center transition-colors ${isActive ? 'bg-teal-500' : (isDark ? 'bg-slate-700' : 'bg-slate-200')}`}>
                                {isActive && <Check size={10} strokeWidth={3} className="text-white" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. DROP BAR: KATEGORI PEMETAAN */}
                <div className={`rounded-2xl border overflow-hidden transition-colors ${theme.bgAccordion}`}>
                  <button
                    type="button"
                    onClick={() => toggleFilterSection('category')}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between transition-colors ${theme.bgAccordionHeader}`}
                  >
                    <div className="flex items-center gap-2">
                      <Layers size={14} className="text-blue-500" />
                      <span className="text-xs font-bold tracking-wide">{t.mapCategory}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
                        {activeFilters.length}/{categories.length}
                      </span>
                      <ChevronDown size={15} className={`${theme.textMuted} transition-transform duration-200 ${openFilterSections.category ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {openFilterSections.category && (
                    <div className={`p-3 pt-2 border-t space-y-2 ${isDark ? 'border-slate-800/80' : 'border-slate-200/80'}`}>
                      <div className="flex items-center justify-end gap-2 pb-1">
                        <button
                          type="button"
                          onClick={() => setActiveFilters(categories)}
                          className="text-[10px] font-bold text-blue-500 hover:underline"
                        >
                          {t.selectAll}
                        </button>
                        <span className="text-slate-400 text-[10px]">•</span>
                        <button
                          type="button"
                          onClick={() => setActiveFilters([])}
                          className={`text-[10px] font-bold hover:underline ${theme.textMuted}`}
                        >
                          {t.clearAll}
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {categories.map(cat => {
                          const isActive = activeFilters.includes(cat);
                          return (
                            <button key={cat} onClick={() => toggleFilter(cat)} className={`flex items-center justify-between w-full px-3 py-2 rounded-xl border-2 transition-all ${isActive ? 'bg-blue-500/10 border-blue-500' : theme.bgFilterItem}`}>
                              <span className={`text-[11px] sm:text-[12px] font-semibold text-left leading-tight pr-2 ${isActive ? 'text-blue-500' : theme.textMuted}`}>{cat}</span>
                              <div className={`w-4 h-4 shrink-0 rounded-md flex items-center justify-center transition-colors ${isActive ? 'bg-blue-500' : (isDark ? 'bg-slate-700' : 'bg-slate-200')}`}>{isActive && <Check size={11} strokeWidth={3} className="text-white" />}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className={`p-4 sm:p-5 border-t ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50/80 border-slate-200'}`}>
                <div className="flex flex-col gap-3">
                  <div className={`flex items-center justify-center gap-2 text-xs sm:text-sm font-medium py-2.5 px-3 rounded-xl border shadow-sm ${theme.bgCard}`}>
                    <Database size={15} className="text-blue-500" /><span>{t.showing} <strong>{filteredData.length}</strong> {t.activeSpots}</span>
                  </div>
                  {isAdmin ? (
                    <div className="flex flex-col gap-2">
                      <button onClick={() => setIsAddModalOpen(true)} className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition text-sm shadow-md"><Plus size={16} /> {t.addData}</button>
                      <button onClick={handleLogout} className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/40 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition text-sm"><LogOut size={16} /> {t.logout}</button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <button onClick={() => setIsUploadModalOpen(true)} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-md text-sm"><Upload size={16} /> {t.uploadDataBtn}</button>
                      <button onClick={() => setIsLoginModalOpen(true)} className={`w-full py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-sm text-sm border ${isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-white' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'}`}><User size={16} /> {t.adminLogin}</button>
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* AREA PETA LEAFLET */}
            <div className="w-full h-full relative z-0">
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className={`absolute top-3 left-3 sm:top-4 sm:left-4 z-[999] p-2.5 rounded-2xl shadow-xl border focus:outline-none transition-all ${theme.bgCard} hover:text-blue-500 active:scale-95`}><Menu size={20} className="sm:w-6 sm:h-6" /></button>
              
              <div className={`absolute top-3 right-3 sm:top-4 sm:right-4 z-[999] flex items-center gap-1 p-1 rounded-2xl shadow-xl border backdrop-blur-md transition-colors duration-300 ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/95 border-slate-200/80'}`}>
                <button 
                  onClick={() => setCurrentBasemap('satellite')} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${currentBasemap === 'satellite' ? 'bg-blue-600 text-white shadow-md' : theme.pillInactive}`}
                >
                  <MapIcon size={14} /> {t.satellitelayer}
                </button>
                <button 
                  onClick={() => setCurrentBasemap('osm')} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${currentBasemap === 'osm' ? 'bg-blue-600 text-white shadow-md' : theme.pillInactive}`}
                >
                  <Layers size={14} /> {t.osmlayer}
                </button>
              </div>

              <MapContainer 
                center={[-2.5, 118.0]} 
                zoom={5} 
                minZoom={2}
                maxBounds={WORLD_BOUNDS}
                maxBoundsViscosity={1.0}
                zoomControl={false} 
                className="w-full h-full z-0" 
                style={{ width: '100%', height: '100%' }}
              >
                <MapResizer isSidebarOpen={isSidebarOpen} />
                <ZoomControl position="bottomright" />
                <TileLayer 
                  key={currentBasemap} 
                  attribution={BASEMAPS[currentBasemap].attribution} 
                  url={BASEMAPS[currentBasemap].url}
                  noWrap={true}
                  bounds={WORLD_BOUNDS}
                />
                
                {filteredData.map(data => {
                  let parsedGeoJson = null;
                  if (data.geoJson) {
                    try { parsedGeoJson = typeof data.geoJson === 'string' ? JSON.parse(data.geoJson) : data.geoJson; } 
                    catch(e) { console.error("Invalid GeoJSON for:", data.name); }
                  }

                  return (
                    <React.Fragment key={data._id || data.id}>
                      {parsedGeoJson ? (
                        <GeoJSON 
                          data={parsedGeoJson} 
                          style={{ color: '#0ea5e9', weight: 2, fillColor: '#0ea5e9', fillOpacity: 0.4 }}
                        >
                          <Popup className={`rounded-2xl p-0 overflow-hidden ${isDark ? 'dark-popup' : ''}`}>
                            {renderPopupContent(data)}
                          </Popup>
                        </GeoJSON>
                      ) : (
                        <CircleMarker
                          center={[Number(data.lat), Number(data.lng)]}
                          radius={7}
                          pathOptions={{
                            color: '#ffffff',
                            weight: 2,
                            fillColor: '#0284c7',
                            fillOpacity: 0.95
                          }}
                        >
                          <Popup className={`rounded-2xl p-0 overflow-hidden ${isDark ? 'dark-popup' : ''}`}>
                            {renderPopupContent(data)}
                          </Popup>
                        </CircleMarker>
                      )}
                    </React.Fragment>
                  );
                })}
              </MapContainer>
            </div>
          </div>
        )}
      </div>

      {/* MODAL PERMINTAAN DATA */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[4000] flex items-center justify-center p-4">
          <div className={`${theme.bgCard} rounded-3xl w-full max-w-lg shadow-2xl p-6 border ${isDark ? 'border-slate-800' : 'border-white'} max-h-[95vh] overflow-y-auto`}>
            <div className={`flex justify-between items-center mb-4 border-b pb-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <h2 className="font-bold text-base sm:text-lg flex items-center gap-2"><Send size={18} className="text-blue-500"/> {t.requestModalTitle}</h2>
              <button onClick={() => setIsRequestModalOpen(false)} className="p-1 rounded-full hover:bg-red-500 hover:text-white transition"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSendRequestWhatsApp} className="space-y-3.5 text-xs sm:text-sm">
              <div><label className="block font-bold mb-1 opacity-80">{t.reqName}</label><input required type="text" value={requestForm.name} onChange={(e) => setRequestForm({...requestForm, name: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Nama Lengkap" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col justify-between"><label className="block font-bold mb-1 opacity-80">{t.reqInst}</label><input required type="text" value={requestForm.inst} onChange={(e) => setRequestForm({...requestForm, inst: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Univ / Instansi" /></div>
                <div className="flex flex-col justify-between"><label className="block font-bold mb-1 opacity-80">{t.reqEmail}</label><input required type="email" value={requestForm.email} onChange={(e) => setRequestForm({...requestForm, email: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="email@domain.com" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 opacity-60 pointer-events-none flex flex-col justify-between">
                  <label className="block font-bold mb-1">{t.reqDataSelect}</label>
                  <input readOnly type="text" value={requestForm.selectedData} className={`w-full p-2.5 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`} />
                </div>
                <div className="flex flex-col justify-between">
                  <label className="block font-bold mb-1 opacity-80">{t.reqYear}</label>
                  <input required type="text" value={requestForm.year} onChange={(e) => setRequestForm({...requestForm, year: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-blue-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Contoh: 2024" />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-2 opacity-80">{t.reqDataTypes}</label>
                <div className="grid grid-cols-2 gap-2">
                  {((requestMapData && requestMapData.availableDataTypes && requestMapData.availableDataTypes.length > 0) ? requestMapData.availableDataTypes : dataTypes).map(type => (
                    <label key={type} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition ${requestForm.requestedTypes.includes(type) ? (isDark ? 'bg-blue-900/30 border-blue-500 text-blue-300' : 'bg-blue-50 border-blue-500 text-blue-700') : (isDark ? 'bg-slate-900 border-slate-700 hover:border-slate-500' : 'bg-slate-50 border-slate-200 hover:border-slate-300')}`}>
                      <input type="checkbox" checked={requestForm.requestedTypes.includes(type)} onChange={() => setRequestForm(prev => ({ ...prev, requestedTypes: prev.requestedTypes.includes(type) ? prev.requestedTypes.filter(t => t !== type) : [...prev.requestedTypes, type] }))} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4" />
                      <span className="font-medium text-xs">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div><label className="block font-bold mb-1 opacity-80">{t.reqPurpose}</label><textarea required value={requestForm.purpose} onChange={(e) => setRequestForm({...requestForm, purpose: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-blue-500 h-16 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Tujuan skripsi, riset, dll..." /></div>
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><MessageCircle size={16} /> {t.sendReqWhatsapp}</button>
                <button type="button" onClick={handleSendRequestEmail} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><Mail size={16} /> {t.sendReqEmail}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PENGAJUAN UPLOAD DATA (USER) */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[4000] flex items-center justify-center p-4">
          <div className={`${theme.bgCard} rounded-3xl w-full max-w-lg shadow-2xl p-6 border ${isDark ? 'border-slate-800' : 'border-white'} max-h-[95vh] overflow-y-auto`}>
            <div className={`flex justify-between items-center mb-4 border-b pb-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <h2 className="font-bold text-base sm:text-lg flex items-center gap-2"><Upload size={18} className="text-emerald-500"/> {t.uploadModalTitle}</h2>
              <button onClick={() => setIsUploadModalOpen(false)} className="p-1 rounded-full hover:bg-red-500 hover:text-white transition"><X size={18} /></button>
            </div>
            <form onSubmit={handleSendUploadWhatsApp} className="space-y-3.5 text-xs sm:text-sm">
              <div><label className="block font-bold mb-1 opacity-80">{t.reqName}</label><input required type="text" value={uploadForm.name} onChange={(e) => setUploadForm({...uploadForm, name: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Nama Anda" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col justify-between"><label className="block font-bold mb-1 opacity-80">{t.reqInst}</label><input required type="text" value={uploadForm.inst} onChange={(e) => setUploadForm({...uploadForm, inst: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Instansi / Univ" /></div>
                <div className="flex flex-col justify-between"><label className="block font-bold mb-1 opacity-80">{t.reqEmail}</label><input required type="email" value={uploadForm.email} onChange={(e) => setUploadForm({...uploadForm, email: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="email@domain.com" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col justify-between">
                  <label className="block font-bold mb-1 opacity-80">{t.uploadDataName}</label>
                  <input required type="text" value={uploadForm.title} onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Judul Peta / Data" />
                </div>
                <div className="flex flex-col justify-between">
                  <label className="block font-bold mb-1 opacity-80">{t.yearLabel}</label>
                  <input required type="text" value={uploadForm.year} onChange={(e) => setUploadForm({...uploadForm, year: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Tahun" />
                </div>
              </div>

              {/* MULTIPLE CATEGORY UNTUK UPLOAD USER */}
              <div>
                <label className="block font-bold mb-2 opacity-80">{t.category}</label>
                <div className={`grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  {categories.map(cat => {
                    const checked = uploadForm.categories.includes(cat);
                    return (
                      <label key={cat} className={`flex items-center gap-1.5 p-1.5 rounded-lg cursor-pointer text-[11px] font-medium transition ${checked ? (isDark ? 'bg-emerald-900/40 text-emerald-300' : 'bg-emerald-100/80 text-emerald-800') : 'opacity-80 hover:opacity-100'}`}>
                        <input type="checkbox" checked={checked} onChange={() => handleUploadCategoryToggle(cat)} className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 shrink-0" />
                        <span className="leading-tight">{cat}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold mb-2 opacity-80">{t.availableData}</label>
                <div className="grid grid-cols-2 gap-2">
                  {dataTypes.map(type => (
                    <label key={type} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition ${uploadForm.types.includes(type) ? (isDark ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300' : 'bg-emerald-50 border-emerald-500 text-emerald-700') : (isDark ? 'bg-slate-900 border-slate-700 hover:border-slate-500' : 'bg-slate-50 border-slate-200 hover:border-slate-300')}`}>
                      <input type="checkbox" checked={uploadForm.types.includes(type)} onChange={() => setUploadForm(prev => ({ ...prev, types: prev.types.includes(type) ? prev.types.filter(t => t !== type) : [...prev.types, type] }))} className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                      <span className="font-medium text-xs">{type}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div><label className="block font-bold mb-1 opacity-80">{t.uploadLink}</label><input required type="url" value={uploadForm.link} onChange={(e) => setUploadForm({...uploadForm, link: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="https://drive.google.com/..." /></div>
              <div><label className="block font-bold mb-1 opacity-80">{t.uploadDesc}</label><textarea required value={uploadForm.description} onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})} className={`w-full p-2.5 rounded-xl border focus:outline-none focus:border-emerald-500 h-16 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="Penjelasan singkat..." /></div>
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><MessageCircle size={16} /> {t.sendReqWhatsapp}</button>
                <button type="button" onClick={handleSendUploadEmail} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><Mail size={16} /> {t.sendReqEmail}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL LOGIN */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[3000] flex items-center justify-center p-4">
          <div className={`${theme.bgCard} rounded-3xl w-full max-w-sm shadow-2xl p-6 border ${isDark ? 'border-slate-800' : 'border-white'}`}>
            <div className="flex justify-between items-center mb-5"><h2 className="font-bold text-lg flex items-center gap-2"><User size={20} className="text-cyan-500"/> {t.adminLogin}</h2><button onClick={() => setIsLoginModalOpen(false)} className="p-1 rounded-full hover:bg-red-500 hover:text-white transition"><X size={18} /></button></div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div><label className="block text-xs font-bold mb-1 opacity-70">Username</label><input required type="text" value={loginForm.username} onChange={(e) => setLoginForm({...loginForm, username: e.target.value})} className={`w-full p-3 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="username" /></div>
              <div><label className="block text-xs font-bold mb-1 opacity-70">Password</label><input required type="password" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} className={`w-full p-3 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="••••••••" /></div>
              <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 rounded-xl mt-2 shadow-lg transition text-sm">Login</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH DATA PETA (ADMIN) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[3000] flex items-center justify-center p-3 sm:p-4">
          <div className={`${theme.bgCard} rounded-3xl w-full max-w-lg shadow-2xl p-6 max-h-[90vh] overflow-y-auto border ${isDark ? 'border-slate-800' : 'border-white'}`}>
            <div className={`flex justify-between items-center mb-4 border-b pb-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}><h2 className="font-bold text-lg flex items-center gap-2"><Plus size={22} className="text-cyan-500"/> {t.modalAddTitle}</h2><button onClick={() => setIsAddModalOpen(false)} className="p-1 rounded-full hover:bg-red-500 hover:text-white transition"><X size={18} /></button></div>
            <form onSubmit={handleAddStation} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col justify-between">
                  <label className="block text-xs font-bold mb-1 opacity-70">{t.nameLabel}</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
                </div>
                <div className="flex flex-col justify-between">
                  <label className="block text-xs font-bold mb-1 opacity-70">{t.yearLabel}</label>
                  <input required type="text" name="year" value={formData.year} onChange={handleInputChange} placeholder="Tahun" className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
                </div>
              </div>

              {/* PEMILIH MODE SPASIAL: POINT (LAT/LNG) ATAU POLYGON (GEOJSON) */}
              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-70">{t.spatialInputMode}</label>
                <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setSpatialInputType('point')}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition ${spatialInputType === 'point' ? 'bg-blue-600 text-white shadow-sm' : theme.textMuted}`}
                  >
                    <MapPin size={14} /> {t.modePointLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpatialInputType('geojson')}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition ${spatialInputType === 'geojson' ? 'bg-cyan-600 text-white shadow-sm' : theme.textMuted}`}
                  >
                    <Shapes size={14} /> {t.modePolygonLabel}
                  </button>
                </div>
              </div>

              {spatialInputType === 'point' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1 opacity-70">{t.lat}</label>
                    <input required type="number" step="any" name="lat" value={formData.lat} onChange={handleInputChange} placeholder="-6.9667" className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1 opacity-70">{t.lng}</label>
                    <input required type="number" step="any" name="lng" value={formData.lng} onChange={handleInputChange} placeholder="110.4167" className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold mb-1 text-cyan-500">{t.geoJsonLabel}</label>
                  <textarea required name="geoJson" value={formData.geoJson} onChange={handleInputChange} className={`w-full p-2.5 rounded-xl text-xs border focus:outline-none focus:border-cyan-500 h-24 font-mono ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'}`} placeholder='{"type": "FeatureCollection", "features": [...]}' />
                </div>
              )}

              {/* MULTIPLE CATEGORY */}
              <div>
                <label className="block text-xs font-bold mb-1.5 opacity-70">{t.category}</label>
                <div className={`grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  {categories.map(cat => {
                    const checked = formData.categories.includes(cat);
                    return (
                      <label key={cat} className={`flex items-center gap-1.5 p-1.5 rounded-lg cursor-pointer text-[11px] font-medium transition ${checked ? (isDark ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100/80 text-blue-800') : 'opacity-80 hover:opacity-100'}`}>
                        <input type="checkbox" checked={checked} onChange={() => handleAdminCategoryToggle(cat)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 shrink-0" />
                        <span className="leading-tight">{cat}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">{t.owner}</label>
                <input required type="text" name="owner" value={formData.owner} onChange={handleInputChange} className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 opacity-70">{t.availableData}</label>
                <div className="grid grid-cols-2 gap-2">
                  {dataTypes.map(type => (
                    <label key={type} className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium cursor-pointer">
                      <input type="checkbox" checked={formData.availableDataTypes.includes(type)} onChange={() => handleCheckboxChange(type)} className="rounded border-slate-300 text-cyan-500 focus:ring-cyan-500 w-3.5 h-3.5" />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
              <div><label className="block text-xs font-bold mb-1 text-cyan-500">{t.photo}</label><input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} placeholder="https://drive.google.com/file/d/..." /></div>
              <div><label className="block text-xs font-bold mb-1 opacity-70">{t.desc}</label><textarea required name="description" value={formData.description} onChange={handleInputChange} className={`w-full p-2.5 rounded-xl text-sm border focus:outline-none focus:border-cyan-500 h-14 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`} /></div>
              <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 rounded-xl mt-3 shadow-lg transition text-sm">{t.saveBtn}</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL METADATA */}
      {modalData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[4000] flex items-center justify-center p-4">
          <div className={`${theme.bgCard} rounded-3xl w-full max-w-lg shadow-2xl p-6 border ${isDark ? 'border-slate-800' : 'border-white'} max-h-[95vh] overflow-y-auto`}>
            <div className={`flex justify-between items-center mb-4 border-b pb-3 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <h2 className="font-bold text-base sm:text-lg flex items-center gap-2"><Database size={18} className="text-blue-500"/> Metadata Peta</h2>
              <button onClick={() => setModalData(null)} className="p-1 rounded-full hover:bg-red-500 hover:text-white transition"><X size={18} /></button>
            </div>
            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="mb-3">
                <img src={formatImageUrl(modalData.imageUrl)} alt={modalData.name} className="w-full h-48 object-cover rounded-2xl shadow-md"
                  onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&q=80"; }} />
              </div>
              <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}><span className="opacity-70">Nama Data</span><span className="col-span-2 font-bold">{modalData.name}</span></div>
              {modalData.year && (
                <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className="opacity-70">Tahun Data</span>
                  <span className="col-span-2 font-semibold flex items-center gap-1.5"><Calendar size={13} className="text-blue-500" /> {modalData.year}</span>
                </div>
              )}
              <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <span className="opacity-70">Kategori</span>
                <span className="col-span-2 flex flex-wrap gap-1.5">
                  {getStationCategories(modalData).map(cat => (
                    <span key={cat} className="bg-blue-600 text-white px-2.5 py-0.5 rounded-md text-xs font-bold">{cat}</span>
                  ))}
                </span>
              </div>
              <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <span className="opacity-70">Data Tersedia</span>
                <span className="col-span-2">
                  {(modalData.availableDataTypes && modalData.availableDataTypes.length > 0) ? (
                    <div className="flex flex-wrap gap-1.5">
                      {modalData.availableDataTypes.map(type => (
                        <span key={type} className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-md text-[10px] font-bold ${isDark ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' : 'bg-teal-50 text-teal-700 border-teal-200'}`}><CheckSquare size={10} /> {type}</span>
                      ))}
                    </div>
                  ) : <span className="opacity-50 italic">-</span>}
                </span>
              </div>
              <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                <span className="opacity-70">Spasial</span>
                <span className="col-span-2 font-mono text-xs">
                  {modalData.geoJson && modalData.geoJson.trim() !== '' 
                    ? `Poligon (GeoJSON)${modalData.lat != null ? ` • Pusat: ${modalData.lat}, ${modalData.lng}` : ''}`
                    : `${modalData.lat}, ${modalData.lng}`}
                </span>
              </div>
              <div className={`grid grid-cols-3 border-b pb-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}><span className="opacity-70">Pengelola</span><span className="col-span-2">{modalData.owner}</span></div>
              <div className="grid grid-cols-3"><span className="opacity-70">Deskripsi</span><span className="col-span-2 leading-relaxed">{modalData.description}</span></div>
              
              <div className={`pt-3 border-t flex flex-col gap-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <button onClick={() => openRequestModal(modalData)} className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><Send size={15} /> {t.requestDataBtn}</button>
                {isAdmin && (
                  <button onClick={() => handleDeleteStation(modalData)} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-md"><Trash2 size={15} /> {t.deleteBtn}</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{__html: `
        .dark-popup .leaflet-popup-content-wrapper, .dark-popup .leaflet-popup-tip { background-color: #0f172a !important; color: white !important; }
        .leaflet-bottom.leaflet-right { margin-bottom: 24px !important; margin-right: 12px !important; }
      `}} />
    </div>
  );
}
