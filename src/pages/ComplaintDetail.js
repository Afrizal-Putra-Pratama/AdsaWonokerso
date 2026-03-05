import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { complaintsAPI, deleteComplaint, categoriesAPI } from '../services/apiService';
import Button from '../components/common/Button';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmModal from '../components/common/ConfirmModal';
import SuccessModal from '../components/common/SuccessModal';
import { FiArrowLeft, FiClock, FiMapPin, FiMessageSquare, FiAlertCircle, FiEdit, FiImage, FiUser } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import EditComplaintModal from '../components/EditComplaintModal';

// Fix Leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function ComplaintDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchComplaintDetail();
    fetchCategories();
  }, [id]);

  const fetchComplaintDetail = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('Fetching complaint ID:', id);
      const response = await complaintsAPI.getById(id);
      
      console.log('API RESPONSE:', response);
      
      if (response.success && response.data) {
        setComplaint(response.data);
        console.log('Complaint loaded:', response.data);
        console.log('Responses:', response.data.responses);
      } else {
        setError(response.message || 'API Error');
        console.error('API Error:', response);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error: ' + err.message);
    }
    
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getList();
      if (response.success) {
        setCategories(response.categories || response.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(false);
    const result = await deleteComplaint(complaint.id);

    if (result.success) {
      setSuccessMessage('Pengaduan berhasil dihapus');
      setShowSuccessModal(true);
      setTimeout(() => {
        navigate('/complaints');
      }, 2000);
    } else {
      setError('Gagal menghapus: ' + result.message);
    }
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    fetchComplaintDetail();
    setSuccessMessage('Pengaduan berhasil diupdate');
    setShowSuccessModal(true);
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      low: 'bg-gray-100 text-gray-700 border border-gray-300',
      medium: 'bg-orange-100 text-orange-700 border border-orange-300',
      high: 'bg-red-100 text-red-700 border border-red-300',
    };
    const labels = {
      low: 'Prioritas Rendah',
      medium: 'Prioritas Sedang',
      high: 'Prioritas Tinggi',
    };
    return (
      <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${badges[priority]}`}>
        {labels[priority]}
      </span>
    );
  };

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-slate-200 dark:border-slate-700 border-t-indigo-600 mb-4"></div>
          <p className="text-xl font-semibold text-slate-700 dark:text-slate-300">Memuat detail pengaduan...</p>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="p-4 bg-red-50 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-800 rounded-xl flex items-start gap-3">
            <FiAlertCircle className="text-red-600 dark:text-red-400 mt-0.5" size={20} />
            <span className="text-red-800 dark:text-red-200 font-medium">{error || 'Pengaduan tidak ditemukan'}</span>
          </div>
        </div>
      </div>
    );
  }

  // Contoh: boleh edit kalau status pending
  const canEdit = complaint.status === 'pending';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors">
      {/* NAVBAR */}
      <nav className="bg-white dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <button 
            onClick={() => navigate(complaint.is_public ? '/public-complaints' : '/complaints')}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <FiArrowLeft size={20} />
            <span className="font-medium hidden sm:inline">Kembali</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">Detail Pengaduan</h1>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
        {/* HEADER CARD */}
        <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
          <div className="flex flex-col lg:flex-row lg:justify-between gap-4 mb-6">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-3 leading-tight">
                {complaint.title}
              </h1>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                <p className="text-sm text-slate-500 dark:text-slate-400">{complaint.category_name}</p>
              </div>
              {getPriorityBadge(complaint.priority)}
            </div>

            <div className="flex flex-col items-end gap-3">
              <StatusBadge status={complaint.status} size="lg" />

              {/* Hanya tombol Edit di detail */}
              {canEdit && (
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowEditModal(true)}
                    className="flex items-center gap-2"
                  >
                    <FiEdit size={16} />
                    <span>Edit</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400 pt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <FiClock className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
              <span className="break-words">{formatDate(complaint.created_at)}</span>
            </div>
            {complaint.location && (
              <div className="flex items-center gap-2">
                <FiMapPin className="text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <span className="break-words">{complaint.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Detail Pengaduan</h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line break-words">
            {complaint.description}
          </p>
        </div>

        {/* MAPS */}
        {complaint.latitude && complaint.longitude && (
          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <FiMapPin className="text-indigo-600" /> Lokasi Pengaduan
            </h2>
            <div className="border-2 border-slate-300 dark:border-slate-600 rounded-xl overflow-hidden" style={{ height: '300px' }}>
              <MapContainer
                center={[parseFloat(complaint.latitude), parseFloat(complaint.longitude)]}
                zoom={15}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={[parseFloat(complaint.latitude), parseFloat(complaint.longitude)]}>
                  <Popup>
                    <strong>{complaint.title}</strong><br />
                    {complaint.location}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        )}

        {/* PHOTOS */}
        {complaint.photos && complaint.photos.length > 0 ? (
          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <FiImage className="text-indigo-600" />
              Foto Bukti ({complaint.photos.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {complaint.photos.map((photo) => {
                let photoUrl = photo.photo_path;
                
                if (photoUrl.includes('localhost:8000')) {
                  photoUrl = photoUrl.replace('http://localhost:8000', 'http://localhost/system-vps-backup/backendAPI-skripsi');
                } else if (!photoUrl.startsWith('http')) {
                  photoUrl = `http://localhost/system-vps-backup/backendAPI-skripsi/uploads/${photoUrl}`;
                }
                
                console.log('Photo URL:', photoUrl);
                
                return (
                  <div key={photo.id} className="border-2 border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                    <img
                      src={photoUrl}
                      alt={photo.caption || 'Foto bukti'}
                      className="w-full h-48 sm:h-64 object-cover cursor-pointer hover:scale-105 transition-transform"
                      onError={(e) => {
                        console.error('Image failed:', photoUrl);
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjhmOGY4Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5YWJhYiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkZvdG8gVGlkYWsgVGVyc2VkaWE8L3RleHQ+PC9zdmc+';
                      }}
                      loading="lazy"
                    />
                    {photo.caption && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-700 border-t border-slate-200 dark:border-slate-600">
                        <p className="text-sm text-slate-600 dark:text-slate-400 break-words">{photo.caption}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8 mb-6 text-center">
            <FiImage className="w-12 h-12 sm:w-16 sm:h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">Tidak ada foto bukti</p>
          </div>
        )}

        {/* RESPON ADMIN */}
        <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <FiMessageSquare className="text-indigo-600" />
            Tanggapan Admin
            {complaint.responses && complaint.responses.length > 0 && (
              <span className="ml-2 px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-sm font-semibold rounded-full">
                {complaint.responses.length}
              </span>
            )}
          </h2>
          
          {complaint.responses && complaint.responses.length > 0 ? (
            <div className="space-y-4">
              {complaint.responses.map((response) => (
                <div 
                  key={response.id} 
                  className="bg-gradient-to-r from-indigo-50 to-slate-50 dark:from-slate-700 dark:to-slate-800 border-2 border-indigo-200 dark:border-slate-600 rounded-xl p-4 sm:p-6 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-indigo-600 to-indigo-700 dark:from-indigo-500 dark:to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                      <FiUser className="text-white" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base sm:text-lg">
                          {response.admin_name || 'Admin Desa'}
                        </h3>
                        <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <FiClock size={14} />
                          {formatDate(response.created_at)}
                        </span>
                      </div>
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line break-words">
                          {response.response}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-slate-100 dark:bg-slate-700 rounded-full mb-4">
                <FiMessageSquare className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400 dark:text-slate-500" />
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">Belum ada tanggapan dari admin</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs sm:text-sm mt-2">Admin akan menanggapi pengaduan Anda segera</p>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {showEditModal && (
        <EditComplaintModal 
          complaint={complaint} 
          categories={categories} 
          onClose={() => setShowEditModal(false)} 
          onSuccess={handleEditSuccess} 
        />
      )}

      {/* Modal konfirmasi hapus, bisa kamu panggil dari tempat lain */}
      {showDeleteConfirm && (
        <ConfirmModal 
          title="Hapus Pengaduan" 
          message="Apakah Anda yakin ingin menghapus pengaduan ini?" 
          onConfirm={handleDelete} 
          onCancel={() => setShowDeleteConfirm(false)} 
        />
      )}

      {showSuccessModal && (
        <SuccessModal 
          message={successMessage} 
          onClose={() => setShowSuccessModal(false)} 
        />
      )}
    </div>
  );
}

export default ComplaintDetail;
