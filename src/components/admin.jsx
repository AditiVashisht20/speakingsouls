import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './adminpanel.css';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import { formatDMY } from '../utils/format';
import { FaCalendarPlus, FaEnvelope, FaList, FaTicketAlt, FaSignOutAlt, FaChartBar, FaFileExcel, FaArrowLeft, FaEdit, FaCopy, FaTrashAlt } from 'react-icons/fa';

const EVENTS_PER_PAGE = 10;
const BOOKINGS_PER_PAGE = 5;
const EVENT_BOOKINGS_PER_PAGE = 10;
const TICKET_EVENTS_PER_PAGE = 10;
const CONTACTS_PER_PAGE = 10;

// Splits a list into pages. The page is clamped so that when the list shrinks
// (e.g. after a delete) we never land on an empty page.
function paginate(items, page, perPage) {
  const pageCount = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(page, 1), pageCount);
  const start = (current - 1) * perPage;
  return { pageCount, current, start, items: items.slice(start, start + perPage) };
}

// Page numbers to show: all of them when there are few, otherwise the first, the last
// and the two either side of the current page, with null marking a "…" gap.
function pageNumbers(current, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const shown = [1, current - 1, current, current + 1, pageCount].filter((n) => n >= 1 && n <= pageCount);
  const unique = [...new Set(shown)].sort((a, b) => a - b);
  return unique.flatMap((n, i) => (i > 0 && n - unique[i - 1] > 1 ? [null, n] : [n]));
}

// Page controls for a list already split by paginate(). Renders nothing for a single page.
function Pagination({ label, pages, total, perPage, onChange, className = '' }) {
  const { pageCount, current, start } = pages;
  if (pageCount <= 1) return null;
  return (
    <nav className={`pagination ${className}`} aria-label={label}>
      <span className="pagination-info">
        Showing {start + 1 === Math.min(start + perPage, total) ? start + 1 : `${start + 1}–${Math.min(start + perPage, total)}`} of {total}
      </span>
      <div className="pagination-controls">
        <button type="button" className="pagination-btn" onClick={() => onChange(current - 1)} disabled={current === 1}>
          ‹ Prev
        </button>
        {pageNumbers(current, pageCount).map((n, i) =>
          n === null ? (
            <span key={`gap-${i}`} className="pagination-gap" aria-hidden="true">…</span>
          ) : (
            <button
              key={n}
              type="button"
              className={`pagination-btn ${n === current ? 'active' : ''}`}
              onClick={() => onChange(n)}
              aria-current={n === current ? 'page' : undefined}
            >
              {n}
            </button>
          )
        )}
        <button type="button" className="pagination-btn" onClick={() => onChange(current + 1)} disabled={current === pageCount}>
          Next ›
        </button>
      </div>
    </nav>
  );
}

// "2026-12-21 19:48:42" -> "21-12-2026, 7:48 pm"
function formatBookedOn(value) {
  if (!value) return '—';
  const date = formatDMY(value);
  if (!date) return String(value);
  const [hh, mm] = (String(value).replace('T', ' ').split(' ')[1] || '').split(':').map(Number);
  if (Number.isNaN(hh) || hh === undefined) return date;
  const h12 = hh % 12 || 12;
  return `${date}, ${h12}:${String(mm || 0).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`;
}

const AdminPanel = () => {
  const [visibleSection, setVisibleSection] = useState('');
  const [bookingData, setBookingData] = useState([]);
  const [eventList, setEventList] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [tickets, setTickets] = useState([]);
  const [selectedEventForTickets, setSelectedEventForTickets] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [prefillData, setPrefillData] = useState(null);
  const [previewScreenshotUrl, setPreviewScreenshotUrl] = useState(null);
  const [eventPage, setEventPage] = useState(1);
  const [bookingPage, setBookingPage] = useState(1);
  const [eventBookingsPage, setEventBookingsPage] = useState(1);
  const [contactsPage, setContactsPage] = useState(1);
  const [ticketEventsPage, setTicketEventsPage] = useState(1);
  // const [ticketSearchQuery, setTicketSearchQuery] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    if (isLoggedIn) {
      fetchEvents();
      fetchBookingData();
      fetchTickets();
      setVisibleSection('dashboard');
    }
  }, [isLoggedIn]);

  // Keep the dashboard's city counts and latest bookings fresh.
  useEffect(() => {
    if (!isLoggedIn || visibleSection !== 'dashboard') return undefined;
    const timer = setInterval(() => {
      fetchTickets();
      // Silent refresh: unlike fetchEvents(), no alert if the backend is briefly unreachable.
      axios
        .get('http://localhost:5000/api/events')
        .then((res) => setEventList(res.data))
        .catch((err) => console.error('Background events refresh failed:', err));
    }, 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, visibleSection]);

  async function fetchTickets() {
    try {
      const res = await fetch('http://localhost:5000/api/reservations');
      const data = await res.json();
      setTickets(data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setTickets([]);
    }
  };
  const handleLogout = () => {
    setIsLoggedIn(false);
    setVisibleSection('');
    navigate('/');
  };
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('http://localhost:5000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
      } else {
        setLoginError('Invalid username or password');
      }
    } catch (err) {
      setLoginError('Server error. Please try again.');
    }
  };
  if (!isLoggedIn) {
    return (
      <div className="login-wrapper">
        <div className="login-box">
          <img src="/images/speaking-souls-logo.png" alt="Speaking Souls" className="login-logo" />
          <h2>Admin Login</h2>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username"
              value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />
            {loginError && <p className="login-error">{loginError}</p>}
            <button type="submit" className="login-btn">Login</button>
          </form>
        </div>
      </div>
    );
  }

  const showTickets = async () => {
    await fetchTickets();
    setSelectedEventForTickets(null);
    setVisibleSection('tickets');
  };

  // FETCH BOOKINGS
  async function fetchBookingData() {
    try {
      const res = await fetch('http://localhost:5000/admin');
      const jsonData = await res.json();
      setBookingData(jsonData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookingData([]);
    }
  }

  // FETCH EVENTS
  async function fetchEvents() {
    try {
      const response = await axios.get('http://localhost:5000/api/events');
      setEventList(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
      alert('Could not fetch events');
    }
  }

  // SECTION HANDLERS
  const showAddEvent = () => {
    setPrefillData(null);
    setVisibleSection('add');
  };

  const showViewData = async () => {
    await fetchBookingData();
    setVisibleSection('view');
  };

  const showEventList = async () => {
    await fetchEvents();
    setVisibleSection('list');
  };

  const handleStartEdit = (event) => {
    setEditingEvent(event);
  };

  const handleDuplicate = (event) => {
    setPrefillData({
      eventName: event.event_name,
      eventDate: event.event_date?.split('T')[0],
      venue: event.venue,
      city: event.city,
      ticketPrice: event.ticket_price,
      performerTicketPrice: event.performer_price || '',
      audienceTicketPrice: event.audience_price || '',
      ticketing_url: event.ticketing_url || '',
      eventTime: event.event_time,
      endTime: event.end_time || '',
      performerSeats: event.performer_seats || '',
      audienceSeats: event.audience_seats || '',
    });
    setVisibleSection('add');
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      try {
        await axios.delete(`http://localhost:5000/api/events/${id}`);
        alert("Event deleted successfully!");
        fetchEvents();
      } catch (error) {
        console.error("Error deleting event:", error);
        alert("Failed to delete event.");
      }
    }
  };
  const downloadTicketsExcel = (customTickets) => {
    const ticketsToUse = customTickets || tickets;
    const data = ticketsToUse.map((ticket, index) => ({
      SrNo: index + 1,
      EventName: ticket.event_name,
      EventCity: ticket.event_city,
      EventDate: formatDMY(ticket.event_date),
      Name: ticket.user_name,
      Phone: ticket.phone_number,
      TicketType: ticket.ticket_type ? (ticket.ticket_type.charAt(0).toUpperCase() + ticket.ticket_type.slice(1)) : '-',
      Genre: ticket.ticket_type === 'performer' ? (ticket.genre || '-') : '-',
      DateBooked: formatDMY(ticket.date_booked) || '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Booked Tickets'
    );
    const now = new Date();

    const fileName = `Booked_Tickets_${String(now.getDate()).padStart(2, '0')
      }-${String(now.getMonth() + 1).padStart(2, '0')
      }-${now.getFullYear()
      }_${String(now.getHours()).padStart(2, '0')
      }-${String(now.getMinutes()).padStart(2, '0')
      }.xlsx`;

    XLSX.writeFile(workbook, fileName);
  };
  // Most recently listed (highest id) first.
  const eventsNewestFirst = [...eventList].sort((a, b) => (b.id || 0) - (a.id || 0));
  const eventPages = paginate(eventsNewestFirst, eventPage, EVENTS_PER_PAGE);
  const showPrice = (v) => (v === null || v === undefined || v === '' ? '—' : `₹${Number(v)}`);
  const showSeats = (v) => (v === null || v === undefined || v === '' ? '—' : v);

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const liveEventsCount = eventList.filter(event => {
    const eventDate = new Date(event.event_date);
    eventDate.setHours(0, 0, 0, 0);
    return eventDate >= todayDate;
  }).length;

  // Live (today or later) events grouped by city, busiest first, with the
  // tickets booked so far for each event. A booking belongs to an event when
  // its event name, city and date match — the same rule the backend uses.
  // City names are grouped case-insensitively ("chd" and "Chd" count together).
  const sameDay = (a, b) => String(a || '').split('T')[0].split(' ')[0] === String(b || '').split('T')[0].split(' ')[0];
  const ticketsFor = (event) =>
    tickets.filter(
      (t) =>
        t.event_name === event.event_name &&
        String(t.event_city || '').toLowerCase() === String(event.city || '').toLowerCase() &&
        sameDay(t.event_date, event.event_date)
    ).length;

  const liveEventsByCity = Object.values(
    eventList.reduce((acc, event) => {
      const eventDate = new Date(event.event_date);
      eventDate.setHours(0, 0, 0, 0);
      if (eventDate < todayDate) return acc;
      const raw = (event.city || 'Unknown').trim();
      const key = raw.toLowerCase();
      const city = raw.charAt(0).toUpperCase() + raw.slice(1);
      acc[key] = acc[key] || { city, count: 0, booked: 0, events: [] };
      const booked = ticketsFor(event);
      acc[key].count += 1;
      acc[key].booked += booked;
      acc[key].events.push({ id: event.id, name: event.event_name, date: String(event.event_date).split('T')[0], booked });
      return acc;
    }, {})
  ).sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));

  // Circle size grows with the number of live events (area-proportional), 96–150px.
  const maxCityCount = liveEventsByCity.length ? liveEventsByCity[0].count : 1;
  const circleSize = (count) => Math.round(96 + 54 * Math.sqrt(count / maxCityCount));

  // All reservations, most recent booking first.
  const latestBookings = [...tickets].sort(
    (a, b) => String(b.date_booked || '').localeCompare(String(a.date_booked || '')) || b.id - a.id
  );
  const bookingPages = paginate(latestBookings, bookingPage, BOOKINGS_PER_PAGE);
  const contactPages = paginate(bookingData, contactsPage, CONTACTS_PER_PAGE);

  return (
    <div className="dashboard-container">
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src="/images/speaking-souls-logo.png" alt="" className="sidebar-brand-logo" />
          <span>Admin</span>
        </div>

        <ul className="sidebar-menu">
          <li className="sidebar-menu-label">Core</li>
          <li className="sidebar-item">
            <div
              className={`sidebar-link ${visibleSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setVisibleSection('dashboard')}
            >
              <FaChartBar className="sidebar-icon" />
              <span>Dashboard</span>
            </div>
          </li>

          <li className="sidebar-menu-label">Management</li>

          <li className="sidebar-item">
            <div
              className={`sidebar-link ${visibleSection === 'add' ? 'active' : ''}`}
              onClick={showAddEvent}
            >
              <FaCalendarPlus className="sidebar-icon" />
              <span>Add Event</span>
            </div>
          </li>

          <li className="sidebar-item">
            <div
              className={`sidebar-link ${visibleSection === 'list' ? 'active' : ''}`}
              onClick={showEventList}
            >
              <FaList className="sidebar-icon" />
              <span>Events Listed</span>
            </div>
          </li>

          <li className="sidebar-item">
            <div
              className={`sidebar-link ${visibleSection === 'view' ? 'active' : ''}`}
              onClick={showViewData}
            >
              <FaEnvelope className="sidebar-icon" />
              <span>Contact Queries</span>
            </div>
          </li>

          <li className="sidebar-item">
            <div
              className={`sidebar-link ${visibleSection === 'tickets' ? 'active' : ''}`}
              onClick={showTickets}
            >
              <FaTicketAlt className="sidebar-icon" />
              <span>Tickets Booked</span>
            </div>
          </li>
        </ul>

        <div className="sidebar-footer">
          <div className="sidebar-user">Logged in as: Admin</div>
          <button onClick={handleLogout} className="logout-btn-sidebar">
            <FaSignOutAlt style={{ marginRight: '6px' }} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        {/* TOP NAVBAR */}
        <header className="top-navbar">
          <div className="navbar-brand-title">Admin Panel</div>
          <div className="navbar-user-section">
            <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>Administrator</span>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="content-area">
          {/* DASHBOARD VIEW (METRICS Summary) */}
          {visibleSection === 'dashboard' && (
            <>
              <div className="metrics-row">
                <div className="metric-card primary">
                  <div className="metric-details">
                    <span className="metric-label">Events Listed</span>
                    <span className="metric-value">{eventList.length}</span>
                  </div>
                  <FaList className="metric-icon" />
                </div>

                <div className="metric-card info">
                  <div className="metric-details">
                    <span className="metric-label">Live Events</span>
                    <span className="metric-value">{liveEventsCount}</span>
                  </div>
                  <FaCalendarPlus className="metric-icon" />
                </div>

                <div className="metric-card success">
                  <div className="metric-details">
                    <span className="metric-label">Tickets Booked</span>
                    <span className="metric-value">{tickets.length}</span>
                  </div>
                  <FaTicketAlt className="metric-icon" />
                </div>

                <div className="metric-card warning">
                  <div className="metric-details">
                    <span className="metric-label">Contact Queries</span>
                    <span className="metric-value">{bookingData.length}</span>
                  </div>
                  <FaEnvelope className="metric-icon" />
                </div>
              </div>

              <div className="dashboard-split">
                {/* LIVE EVENTS BY CITY */}
                <div className="card dashboard-city-card">
                  <div className="card-header">
                    <h3>Live Events by City</h3>
                    <span className="dashboard-pill">{liveEventsCount} live</span>
                  </div>
                  <div className="card-body">
                    {liveEventsByCity.length > 0 ? (
                      <ul className="city-bubbles">
                        {liveEventsByCity.map(({ city, count, booked, events }, i) => (
                          <li
                            key={city}
                            className={`city-bubble tone-${i % 4}`}
                            tabIndex={0}
                            aria-label={`${city}: ${count} live ${count === 1 ? 'event' : 'events'}, ${booked} ${booked === 1 ? 'ticket' : 'tickets'} booked so far`}
                          >
                            <div className="city-circle" style={{ width: circleSize(count), height: circleSize(count) }}>
                              <span className="city-circle-count">{count}</span>
                              <span className="city-circle-label">{count === 1 ? 'event' : 'events'}</span>
                            </div>
                            <span className="city-bubble-name">{city}</span>

                            <div className="city-tooltip" role="tooltip">
                              <div className="city-tooltip-head">
                                <strong>{booked}</strong> {booked === 1 ? 'ticket' : 'tickets'} booked till now
                              </div>
                              <ul>
                                {events.map((e) => (
                                  <li key={e.id ?? `${e.name}-${e.date}`}>
                                    <span>
                                      {e.name}
                                      <small>{formatDMY(e.date)}</small>
                                    </span>
                                    <b>{e.booked}</b>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="dashboard-empty">No live events right now.</p>
                    )}
                  </div>
                </div>

                {/* LATEST BOOKINGS */}
                <div className="card dashboard-bookings-card">
                  <div className="card-header">
                    <h3>Latest Bookings</h3>
                    <span className="dashboard-pill">{tickets.length} total</span>
                  </div>
                  <div className="card-body dashboard-table-wrap">
                    {latestBookings.length > 0 ? (
                      <table className="admin-table dashboard-bookings-table">
                        <thead>
                          <tr>
                            <th>Booked On</th>
                            <th>Event Name</th>
                            <th>Booked By</th>
                            <th>Ticket</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookingPages.items.map((b) => (
                            <tr key={b.id}>
                              <td className="nowrap">{formatBookedOn(b.date_booked)}</td>
                              <td>
                                <strong className="booking-event">{b.event_name}</strong>
                                <small className="booking-sub">
                                  {[b.event_city, formatDMY(b.event_date)].filter(Boolean).join(' · ')}
                                </small>
                              </td>
                              <td>
                                <span className="booking-name">{b.user_name}</span>
                                {b.phone_number && <small className="booking-sub">{b.phone_number}</small>}
                                {b.email && <small className="booking-sub">{b.email}</small>}
                              </td>
                              <td className="nowrap">
                                {b.ticket_type ? (
                                  <span className={`ticket-badge ${b.ticket_type}`}>{b.ticket_type}</span>
                                ) : (
                                  '—'
                                )}
                                {b.ticket_type === 'performer' && b.genre && (
                                  <small className="booking-sub booking-genre">Genre: {b.genre}</small>
                                )}
                                {b.amount && <small className="booking-sub">₹{Number(b.amount)}</small>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="dashboard-empty">No bookings yet.</p>
                    )}
                  </div>
                  <Pagination
                    label="Latest bookings pages"
                    className="dashboard-pagination"
                    pages={bookingPages}
                    total={latestBookings.length}
                    perPage={BOOKINGS_PER_PAGE}
                    onChange={setBookingPage}
                  />
                </div>
              </div>
            </>
          )}

          {/* SECTION: ADD EVENT FORM */}
          {visibleSection === 'add' && (
            <div className="card">
              <div className="card-header">
                <h3>Add New Event</h3>
              </div>
              <div className="card-body">
                <AddEventForm key={prefillData ? JSON.stringify(prefillData) : 'new'} prefillData={prefillData} onSuccess={() => setVisibleSection('list')} />
              </div>
            </div>
          )}

          {/* SECTION: EVENTS LISTED */}
          {visibleSection === 'list' && (
            <div className="card">
              <div className="card-header">
                <h3>Events Listed</h3>
              </div>
              <div className="card-body">
                {eventList.length > 0 ? (
                  <div className="events-table-wrap">
                  <table className="admin-table events-list-table">
                    <thead>
                      <tr>
                        <th>Event Name</th>
                        <th>Date</th>
                        <th>Venue</th>
                        <th>City</th>
                        <th>Performer Price</th>
                        <th>Audience Price</th>
                        <th>Performer Seats</th>
                        <th>Audience Seats</th>
                        <th>Time</th>
                        <th>Poster</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {eventPages.items.map((event, index) => (
                        <tr key={event.id ?? index}>
                          <td>{event.event_name}</td>
                          <td>{formatDMY(event.event_date)}</td>
                          <td>{event.venue}</td>
                          <td>{event.city}</td>
                          <td>{showPrice(event.performer_price)}</td>
                          <td>{showPrice(event.audience_price)}</td>
                          <td>{showSeats(event.performer_seats)}</td>
                          <td>{showSeats(event.audience_seats)}</td>
                          <td>{event.event_time}{event.end_time ? ` – ${event.end_time}` : ''}</td>
                          <td>
                            <a href={event.poster} download>
                              Download Poster
                            </a>
                          </td>
                          <td>
                            <button
                              onClick={() => handleStartEdit(event)}
                              className="action-btn edit"
                              title="Edit Event"
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              onClick={() => handleDuplicate(event)}
                              className="action-btn duplicate"
                              title="Duplicate Event"
                            >
                              <FaCopy /> Duplicate
                            </button>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="action-btn delete"
                              title="Delete Event"
                            >
                              <FaTrashAlt /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                ) : (
                  <p>No events found.</p>
                )}

                <Pagination
                  label="Events pages"
                  pages={eventPages}
                  total={eventList.length}
                  perPage={EVENTS_PER_PAGE}
                  onChange={setEventPage}
                />
              </div>
            </div>
          )}

          {/* SECTION: CONTACT US QUERIES */}
          {visibleSection === 'view' && (
            <div className="card">
              <div className="card-header">
                <h3>Contact Us Queries</h3>
              </div>
              <div className="card-body">
                {bookingData.length > 0 ? (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Contact</th>
                        <th>Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contactPages.items.map((entry, index) => (
                        <tr key={contactPages.start + index}>
                          <td>{entry.name}</td>
                          <td>{entry.email}</td>
                          <td>{entry.contact}</td>
                          <td>{entry.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No bookings found.</p>
                )}

                <Pagination
                  label="Contact query pages"
                  pages={contactPages}
                  total={bookingData.length}
                  perPage={CONTACTS_PER_PAGE}
                  onChange={setContactsPage}
                />
              </div>
            </div>
          )}

          {/* SECTION: TICKETS BOOKED */}
          {visibleSection === 'tickets' && (
            <div className="card">
              {(() => {
                const uniqueBookedEvents = [];
                tickets.forEach(ticket => {
                  const dateStr = ticket.event_date?.split('T')[0];
                  const key = `${ticket.event_name}|${ticket.event_city}|${dateStr}`;
                  if (!uniqueBookedEvents.some(e => e.key === key)) {
                    const bookingsCount = tickets.filter(t =>
                      t.event_name === ticket.event_name &&
                      t.event_city === ticket.event_city &&
                      t.event_date?.split('T')[0] === dateStr
                    ).length;

                    uniqueBookedEvents.push({
                      key,
                      event_name: ticket.event_name,
                      event_city: ticket.event_city,
                      event_date: dateStr,
                      bookingsCount
                    });
                  }
                });

                if (selectedEventForTickets === null) {
                  const ticketEventPages = paginate(uniqueBookedEvents, ticketEventsPage, TICKET_EVENTS_PER_PAGE);
                  return (
                    <>
                      <div className="card-header">
                        <h3>Tickets Booked - Select Event</h3>
                        <button
                          className="download-btn"
                          onClick={() => downloadTicketsExcel()}
                        >
                          <FaFileExcel />
                          Download All Tickets Excel
                        </button>
                      </div>
                      <div className="card-body">
                        {uniqueBookedEvents.length > 0 ? (
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>Event Name</th>
                                <th>Event City</th>
                                <th>Event Date</th>
                                <th>Total Bookings</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {ticketEventPages.items.map((evt, idx) => (
                                <tr key={idx}>
                                  <td>{evt.event_name}</td>
                                  <td>{evt.event_city}</td>
                                  <td>{formatDMY(evt.event_date)}</td>
                                  <td><strong style={{ color: '#086b4a' }}>{evt.bookingsCount}</strong></td>
                                  <td>
                                    <button
                                      onClick={() => {
                                        setEventBookingsPage(1);
                                        setSelectedEventForTickets(evt);
                                      }}
                                      className="download-btn"
                                      style={{ padding: '4px 10px', fontSize: '0.8rem', background: '#086b4a' }}
                                    >
                                      View Bookings
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p>No booked tickets found.</p>
                        )}
                        <Pagination
                          label="Tickets booked pages"
                          pages={ticketEventPages}
                          total={uniqueBookedEvents.length}
                          perPage={TICKET_EVENTS_PER_PAGE}
                          onChange={setTicketEventsPage}
                        />
                      </div>
                    </>
                  );
                } else {
                  const filtered = tickets.filter(t =>
                    t.event_name === selectedEventForTickets.event_name &&
                    t.event_city === selectedEventForTickets.event_city &&
                    t.event_date?.split('T')[0] === selectedEventForTickets.event_date
                  );
                  const filteredPages = paginate(filtered, eventBookingsPage, EVENT_BOOKINGS_PER_PAGE);
                  return (
                    <>
                      <div className="card-header" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                          <button
                            onClick={() => setSelectedEventForTickets(null)}
                            className="download-btn"
                            style={{ padding: '6px 12px', background: '#2f4f40' }}
                          >
                            <FaArrowLeft /> Back
                          </button>
                          <h3 style={{ margin: 0 }}>
                            Bookings: <span style={{ color: '#2f4f40' }}>{selectedEventForTickets.event_name}</span> ({selectedEventForTickets.event_city} - {formatDMY(selectedEventForTickets.event_date)})
                          </h3>
                        </div>
                        <button
                          className="download-btn"
                          onClick={() => downloadTicketsExcel(filtered)}
                        >
                          <FaFileExcel />
                          Download Event Excel
                        </button>
                      </div>
                      <div className="card-body">
                        {filtered.length > 0 ? (
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>Sr. No.</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Ticket Type</th>
                                <th>Genre</th>
                                <th>Payment Screenshot</th>
                                <th>Date Booked</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredPages.items.map((ticket, index) => (
                                <tr key={ticket.id ?? index}>
                                  <td>{filteredPages.start + index + 1}</td>
                                  <td>{ticket.user_name}</td>
                                  <td>{ticket.phone_number}</td>
                                  <td>{ticket.email}</td>
                                  <td style={{ textTransform: 'capitalize' }}>{ticket.ticket_type || '-'}</td>
                                  <td>{ticket.ticket_type === 'performer' ? (ticket.genre || '-') : '-'}</td>
                                  <td>
                                    {ticket.payment_screenshot ? (
                                      <img
                                        src={`http://localhost:5000/uploads/${ticket.payment_screenshot}`}
                                        alt="Payment Screenshot"
                                        style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer', border: '1px solid #ccc' }}
                                        onClick={() => setPreviewScreenshotUrl(`http://localhost:5000/uploads/${ticket.payment_screenshot}`)}
                                      />
                                    ) : (
                                      <span style={{ color: '#aaa', fontSize: '0.85rem' }}>No Screenshot</span>
                                    )}
                                  </td>
                                  <td>{formatDMY(ticket.date_booked) || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p>No bookings found for this event.</p>
                        )}
                        <Pagination
                          label="Event bookings pages"
                          pages={filteredPages}
                          total={filtered.length}
                          perPage={EVENT_BOOKINGS_PER_PAGE}
                          onChange={setEventBookingsPage}
                        />
                      </div>
                    </>
                  );
                }
              })()}
            </div>
          )}
        </div>
      </main>

      {/* EDIT EVENT MODAL OVERLAY */}
      {editingEvent && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content">
            <button className="admin-modal-close" onClick={() => setEditingEvent(null)}>✖</button>
            <h2>Edit Event: {editingEvent.event_name}</h2>
            <EditEventForm
              event={editingEvent}
              onSuccess={() => {
                setEditingEvent(null);
                fetchEvents();
              }}
            />
          </div>
        </div>
      )}

      {/* INLINE SCREENSHOT PREVIEW MODAL */}
      {previewScreenshotUrl && (
        <div className="admin-modal-overlay" onClick={() => setPreviewScreenshotUrl(null)}>
          <div className="admin-modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', width: '90%', textAlign: 'center', position: 'relative' }}>
            <button className="admin-modal-close" onClick={() => setPreviewScreenshotUrl(null)}>✖</button>
            <h3 style={{ marginBottom: '15px', color: '#0f3d2c' }}>Payment Screenshot</h3>
            <img src={previewScreenshotUrl} alt="Payment Screenshot Preview" style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '8px', border: '1px solid #ddd', objectFit: 'contain' }} />
          </div>
        </div>
      )}
    </div>
  );
};

// COMPONENT: ADD EVENT FORM
const AddEventForm = ({ prefillData, onSuccess }) => {
  const [formData, setFormData] = useState({
    eventName: prefillData?.eventName || '',
    eventDate: prefillData?.eventDate || '',
    venue: prefillData?.venue || '',
    city: prefillData?.city || '',
    performerTicketPrice: prefillData?.performerTicketPrice || '',
    audienceTicketPrice: prefillData?.audienceTicketPrice || '',
    performerSeats: prefillData?.performerSeats || '',
    audienceSeats: prefillData?.audienceSeats || '',
    qrCode: null,
    ticketing_url: prefillData?.ticketing_url || '',
    eventTime: prefillData?.eventTime || '',
    endTime: prefillData?.endTime || '',
    poster: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null) {
        data.append(key, value);
      }
    });

    try {
      await axios.post('http://localhost:5000/api/events', data);
      alert('Event added successfully!');
      onSuccess(); // Switch to Event List section after success
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Failed to add event');

    }
  };

  return (
    <form className="event-form" onSubmit={handleSubmit} encType="multipart/form-data">
      <div className="form-group">
        <label>Event Name</label>
        <input type="text" name="eventName" value={formData.eventName} placeholder="Enter Event Name" onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Event Date</label>
        <input type="date" name="eventDate" value={formData.eventDate} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Venue</label>
        <input type="text" name="venue" value={formData.venue} placeholder="Enter Venue" onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>City</label>
        <input type="text" name="city" value={formData.city} placeholder="Enter City" onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Performer Ticket Price (INR)</label>
        <input type="number" name="performerTicketPrice" value={formData.performerTicketPrice} placeholder="Enter Performer Price" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Audience Ticket Price (INR)</label>
        <input type="number" name="audienceTicketPrice" value={formData.audienceTicketPrice} placeholder="Enter Audience Price" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Total Performer Seats</label>
        <input type="number" name="performerSeats" value={formData.performerSeats} placeholder="Enter Total Performer Seats" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Total Audience Seats</label>
        <input type="number" name="audienceSeats" value={formData.audienceSeats} placeholder="Enter Total Audience Seats" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>QR Code Image (optional)</label>
        <input type="file" name="qrCode" accept="image/*" onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Ticketing URL (optional)</label>
        <input type="text" name="ticketing_url" value={formData.ticketing_url} placeholder="Enter external ticketing URL" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Start Time</label>
        <input type="time" name="eventTime" value={formData.eventTime} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>End Time (optional)</label>
        <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Upload Poster Image</label>
        <input type="file" name="poster" accept="image/*" onChange={handleChange} required />
      </div>
      <button type="submit">Submit Event</button>
    </form>
  );
};

// COMPONENT: EDIT EVENT FORM
const EditEventForm = ({ event, onSuccess }) => {
  const [formData, setFormData] = useState({
    eventName: event.event_name,
    eventDate: event.event_date?.split('T')[0] || '',
    venue: event.venue,
    city: event.city,
    ticketPrice: event.ticket_price || '',
    performerTicketPrice: event.performer_price || '',
    audienceTicketPrice: event.audience_price || '',
    performerSeats: event.performer_seats || '',
    audienceSeats: event.audience_seats || '',
    qrCode: null,
    eventTime: event.event_time || '',
    endTime: event.end_time || '',
    ticketing_url: event.ticketing_url || '',
    poster: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== null) {
        data.append(key, value);
      }
    });

    try {
      await axios.put(`http://localhost:5000/api/events/${event.id}`, data);
      alert('Event updated successfully!');
      onSuccess();
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event');
    }
  };

  return (
    <form className="event-form" onSubmit={handleSubmit} encType="multipart/form-data">
      <div className="form-group">
        <label>Event Name</label>
        <input type="text" name="eventName" value={formData.eventName} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Event Date</label>
        <input type="date" name="eventDate" value={formData.eventDate} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Venue</label>
        <input type="text" name="venue" value={formData.venue} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>City</label>
        <input type="text" name="city" value={formData.city} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Ticket Price (INR)</label>
        <input type="number" name="ticketPrice" value={formData.ticketPrice} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Performer Ticket Price (INR)</label>
        <input type="number" name="performerTicketPrice" value={formData.performerTicketPrice} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Audience Ticket Price (INR)</label>
        <input type="number" name="audienceTicketPrice" value={formData.audienceTicketPrice} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Total Performer Seats</label>
        <input type="number" name="performerSeats" value={formData.performerSeats} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Total Audience Seats</label>
        <input type="number" name="audienceSeats" value={formData.audienceSeats} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>QR Code Image (optional)</label>
        <input type="file" name="qrCode" accept="image/*" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Start Time</label>
        <input type="time" name="eventTime" value={formData.eventTime} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>End Time (optional)</label>
        <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Ticketing URL (optional)</label>
        <input type="text" name="ticketing_url" value={formData.ticketing_url} onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Upload New Poster Image (Optional)</label>
        <input type="file" name="poster" accept="image/*" onChange={handleChange} />
        <small style={{ color: '#5e7a6b', marginTop: '4px' }}>Leave blank to keep existing poster.</small>
      </div>
      <button type="submit">Update Event</button>
    </form>
  );
};

export default AdminPanel;
