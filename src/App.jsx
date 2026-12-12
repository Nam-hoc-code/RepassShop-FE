import { useEffect, useMemo, useState } from 'react';

const listings = [
  { id: 1, event: 'Soundwave Vietnam 2027', date: '2027-03-20', location: 'Hà Nội', ticketType: 'Zone A · 1 vé', price: 1250000, seller: 'minh.tran', status: 'available', verification: 'verified', note: 'Vé điện tử, chuyển qua nền tảng phát hành chính thức.' },
  { id: 2, event: 'Lời Thề Non Sông', date: '2027-04-05', location: 'Hồ Chí Minh', ticketType: 'Khán đài B · 2 vé', price: 980000, seller: 'anhthu.pass', status: 'available', verification: 'reviewing', note: 'Đang chờ quản trị viên kiểm tra bằng chứng sở hữu.' },
  { id: 3, event: 'Neon Nights Live', date: '2027-05-12', location: 'Đà Nẵng', ticketType: 'Early entry · 1 vé', price: 750000, seller: 'linh.nguyen', status: 'holding', verification: 'verified', note: 'Tin đang được giữ trong thời gian thương lượng.' },
  { id: 4, event: 'Soundwave Vietnam 2027', date: '2027-03-20', location: 'Hà Nội', ticketType: 'Zone B · 1 vé', price: 620000, seller: 'ticket.corner', status: 'sold', verification: 'verified', note: 'Tin đã hoàn tất chuyển nhượng.' },
  { id: 5, event: 'Summer Beat Fan Meeting', date: '2027-06-01', location: 'Hồ Chí Minh', ticketType: 'Standard · 1 vé', price: 450000, seller: 'hoangyen', status: 'available', verification: 'risk', note: 'Vé chỉ có ảnh QR, cần kiểm tra thủ công trước khi giao dịch.' }
];

const verificationLabels = {
  verified: { label: 'Đã xác minh', className: 'badge-success' },
  reviewing: { label: 'Đang kiểm tra', className: 'badge-warning' },
  risk: { label: 'Rủi ro cao', className: 'badge-danger' }
};

const statusLabels = { available: 'Đang bán', holding: 'Đang giữ', sold: 'Đã bán' };
const initialForm = { event: '', ticketType: '', date: '', location: '', price: '', expiry: '', evidence: null };

function formatPrice(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
}

function VerificationBadge({ level }) {
  const config = verificationLabels[level];
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}

function App() {
  const [activeView, setActiveView] = useState('browse');
  const [selectedListing, setSelectedListing] = useState(null);
  const [filters, setFilters] = useState({ event: '', date: '', location: '', price: 'all' });
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState(null);

  const filteredListings = useMemo(() => listings.filter((listing) => {
    const matchesEvent = !filters.event || listing.event === filters.event;
    const matchesDate = !filters.date || listing.date === filters.date;
    const matchesLocation = !filters.location || listing.location === filters.location;
    const matchesPrice = filters.price === 'all'
      || (filters.price === 'under-700' && listing.price < 700000)
      || (filters.price === '700-1000' && listing.price >= 700000 && listing.price <= 1000000)
      || (filters.price === 'over-1000' && listing.price > 1000000);
    return matchesEvent && matchesDate && matchesLocation && matchesPrice;
  }), [filters]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') setSelectedListing(null);
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  function updateFilter(name, value) { setFilters((current) => ({ ...current, [name]: value })); }
  function updateForm(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setPreview(null);
  }

  function validateForm() {
    const requiredFields = { event: 'Vui lòng nhập tên sự kiện.', ticketType: 'Vui lòng nhập loại vé.', date: 'Vui lòng chọn ngày sự kiện.', location: 'Vui lòng nhập địa điểm.', price: 'Vui lòng nhập giá bán.', expiry: 'Vui lòng chọn hạn giữ tin.' };
    const nextErrors = Object.fromEntries(Object.entries(requiredFields).filter(([field]) => !form[field]));
    if (form.price && Number(form.price) <= 0) nextErrors.price = 'Giá bán phải lớn hơn 0.';
    if (!form.evidence) nextErrors.evidence = 'Vui lòng chọn bằng chứng sở hữu để tạo preview.';
    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) { setPreview(null); return; }
    setPreview({ ...form, seller: 'preview.user', verification: 'reviewing' });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block"><span className="brand-mark">R</span><div><p className="brand-name">RePass</p><p className="brand-caption">Vé rõ nguồn, giao dịch rõ ràng</p></div></div>
        <nav className="main-nav" aria-label="Điều hướng chính"><button className={activeView === 'browse' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('browse')}>Khám phá vé</button><button className={activeView === 'sell' ? 'nav-link active' : 'nav-link'} onClick={() => setActiveView('sell')}>Đăng bán</button></nav>
        <span className="demo-pill">Prototype MVP</span>
      </header>

      <main className="content-wrap">
        {activeView === 'browse' ? (
          <>
            <section className="page-heading"><div><p className="eyebrow">Marketplace</p><h1>Tìm vé cho sự kiện tiếp theo</h1><p className="intro">Chọn tin có thông tin rõ ràng và kiểm tra nhãn xác minh trước khi liên hệ.</p></div><button className="primary-button" onClick={() => setActiveView('sell')}>+ Đăng bán vé</button></section>
            <section className="filter-panel" aria-label="Bộ lọc vé">
              <label>Sự kiện<select value={filters.event} onChange={(event) => updateFilter('event', event.target.value)}><option value="">Tất cả sự kiện</option>{[...new Set(listings.map((listing) => listing.event))].map((event) => <option key={event} value={event}>{event}</option>)}</select></label>
              <label>Ngày sự kiện<select value={filters.date} onChange={(event) => updateFilter('date', event.target.value)}><option value="">Tất cả ngày</option>{[...new Set(listings.map((listing) => listing.date))].sort().map((date) => <option key={date} value={date}>{formatDate(date)}</option>)}</select></label>
              <label>Địa điểm<select value={filters.location} onChange={(event) => updateFilter('location', event.target.value)}><option value="">Tất cả địa điểm</option>{[...new Set(listings.map((listing) => listing.location))].map((location) => <option key={location} value={location}>{location}</option>)}</select></label>
              <label>Khoảng giá<select value={filters.price} onChange={(event) => updateFilter('price', event.target.value)}><option value="all">Tất cả mức giá</option><option value="under-700">Dưới 700.000đ</option><option value="700-1000">700.000đ – 1.000.000đ</option><option value="over-1000">Trên 1.000.000đ</option></select></label>
              <div className="result-count" aria-live="polite"><strong>{filteredListings.length}</strong><span>tin phù hợp</span></div>
            </section>
            {filteredListings.length > 0 ? <section className="listing-grid" aria-label="Danh sách vé">{filteredListings.map((listing) => <article className="listing-card" key={listing.id}><div className="card-topline"><VerificationBadge level={listing.verification} /><span className={`status status-${listing.status}`}>{statusLabels[listing.status]}</span></div><h2>{listing.event}</h2><p className="ticket-type">{listing.ticketType}</p><div className="listing-meta"><span>◷ {formatDate(listing.date)}</span><span>⌖ {listing.location}</span></div><div className="card-footer"><div><span className="price-label">Giá đề xuất</span><strong className="price">{formatPrice(listing.price)}</strong></div><button className="outline-button" onClick={() => setSelectedListing(listing)}>Xem chi tiết</button></div></article>)}</section> : <div className="empty-state">Không tìm thấy tin phù hợp. Hãy thử nới bộ lọc.</div>}
          </>
        ) : (
          <section className="sell-layout"><div className="page-heading compact-heading"><div><p className="eyebrow">Seller workspace</p><h1>Tạo tin bán vé</h1><p className="intro">Bản nháp chỉ hiển thị trong prototype và chưa gửi lên RePass-BE.</p></div><button className="outline-button" onClick={() => setActiveView('browse')}>← Về danh sách</button></div>
            <div className="form-preview-grid"><form className="listing-form" onSubmit={handleSubmit} noValidate><div className="form-section"><h2>Thông tin sự kiện</h2><div className="form-grid">
              <label>Sự kiện *<input value={form.event} onChange={(event) => updateForm('event', event.target.value)} placeholder="Ví dụ: Soundwave Vietnam 2027" />{errors.event && <span className="field-error">{errors.event}</span>}</label>
              <label>Loại vé *<input value={form.ticketType} onChange={(event) => updateForm('ticketType', event.target.value)} placeholder="Ví dụ: Zone A · 1 vé" />{errors.ticketType && <span className="field-error">{errors.ticketType}</span>}</label>
              <label>Ngày sự kiện *<input type="date" value={form.date} onChange={(event) => updateForm('date', event.target.value)} />{errors.date && <span className="field-error">{errors.date}</span>}</label>
              <label>Địa điểm *<input value={form.location} onChange={(event) => updateForm('location', event.target.value)} placeholder="Hà Nội" />{errors.location && <span className="field-error">{errors.location}</span>}</label>
              <label>Giá bán (VNĐ) *<input type="number" min="1" value={form.price} onChange={(event) => updateForm('price', event.target.value)} placeholder="1250000" />{errors.price && <span className="field-error">{errors.price}</span>}</label>
              <label>Hạn giữ tin *<input type="date" value={form.expiry} onChange={(event) => updateForm('expiry', event.target.value)} />{errors.expiry && <span className="field-error">{errors.expiry}</span>}</label>
            </div></div><div className="form-section"><h2>Bằng chứng sở hữu</h2><label className="upload-box"><span className="upload-icon">↑</span><span><strong>{form.evidence ? form.evidence.name : 'Chọn ảnh hoặc PDF bằng chứng'}</strong><small>QR và mã sử dụng sẽ không hiển thị công khai</small></span><input type="file" accept="image/*,.pdf" onChange={(event) => updateForm('evidence', event.target.files?.[0] || null)} /></label>{errors.evidence && <span className="field-error">{errors.evidence}</span>}</div><button className="primary-button full-width" type="submit">Tạo preview tin đăng</button></form>
              <div className="preview-column"><p className="preview-label">Live preview</p>{preview ? <article className="listing-card preview-card"><div className="card-topline"><VerificationBadge level="reviewing" /><span className="status status-available">Bản nháp</span></div><h2>{preview.event}</h2><p className="ticket-type">{preview.ticketType}</p><div className="listing-meta"><span>◷ {formatDate(preview.date)}</span><span>⌖ {preview.location}</span></div><div className="card-footer"><div><span className="price-label">Giá đề xuất</span><strong className="price">{formatPrice(Number(preview.price))}</strong></div><span className="seller-name">@{preview.seller}</span></div><div className="preview-note">Bằng chứng đã được che mã nhạy cảm trong chế độ công khai.</div></article> : <div className="preview-placeholder"><span>✦</span><h2>Preview tin đăng</h2><p>Điền đủ thông tin và bằng chứng để xem tin trước khi gửi duyệt.</p></div>}<div className="trust-note"><strong>RePass kiểm duyệt thủ công</strong><span>Nhãn “Đang kiểm tra” không có nghĩa là vé đã được bảo đảm giao dịch.</span></div></div>
            </div>
          </section>
        )}
      </main>

      {selectedListing && <div className="modal-backdrop" role="presentation" onClick={() => setSelectedListing(null)}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Đóng" onClick={() => setSelectedListing(null)}>×</button><div className="card-topline"><VerificationBadge level={selectedListing.verification} /><span className={`status status-${selectedListing.status}`}>{statusLabels[selectedListing.status]}</span></div><p className="eyebrow">Ticket detail</p><h2 id="detail-title">{selectedListing.event}</h2><p className="ticket-type">{selectedListing.ticketType}</p><div className="detail-list"><span><b>Ngày</b>{formatDate(selectedListing.date)}</span><span><b>Địa điểm</b>{selectedListing.location}</span><span><b>Người bán</b>@{selectedListing.seller}</span><span><b>Giá</b>{formatPrice(selectedListing.price)}</span></div><div className="security-callout"><strong>Về nhãn xác minh</strong><p>{selectedListing.note}</p><small>RePass hiện hỗ trợ kết nối và kiểm duyệt thủ công, chưa cung cấp cơ chế giữ tiền hoặc cam kết hoàn tiền.</small></div><button className="primary-button full-width" disabled={selectedListing.status !== 'available'}>{selectedListing.status === 'available' ? 'Liên hệ người bán' : 'Tin không còn khả dụng'}</button></section></div>}
    </div>
  );
}

export default App;
