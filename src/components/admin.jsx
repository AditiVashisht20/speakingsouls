import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './adminpanel.css';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import { FaCalendarPlus, FaEnvelope, FaList, FaTicketAlt, FaSignOutAlt, FaChartBar, FaFileExcel, FaUserShield, FaArrowLeft, FaEdit, FaCopy, FaTrashAlt } from 'react-icons/fa';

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
      eventTime: event.event_time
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
    const data = ticketsToUse.map(ticket => ({
      ID: ticket.id,
      EventName: ticket.event_name,
      EventCity: ticket.event_city,
      EventDate: ticket.event_date?.split('T')[0],
      Name: ticket.user_name,
      Phone: ticket.phone_number,
      DateBooked: ticket.date_booked
        ? ticket.date_booked.split('T')[0]
        : '-'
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
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const liveEventsCount = eventList.filter(event => {
    const eventDate = new Date(event.event_date);
    eventDate.setHours(0, 0, 0, 0);
    return eventDate >= todayDate;
  }).length;

  return (
    <div className="dashboard-container">
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <FaUserShield className="sidebar-brand-icon" />
          <span>Speaking Souls</span>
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

              <div className="card" style={{ marginTop: '20px' }}>
                <div className="card-header">
                  <h3>Welcome to the Admin Dashboard</h3>
                </div>
                <div className="card-body">
                  <p>Select an option from the left sidebar to manage events, view bookings, download tickets Excel, or respond to user contact queries.</p>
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
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Event Name</th>
                        <th>Date</th>
                        <th>Venue</th>
                        <th>City</th>
                        <th>Ticket Price</th>
                        <th>Time</th>
                        <th>Poster</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {eventList.map((event, index) => (
                        <tr key={index}>
                          <td>{event.event_name}</td>
                          <td>{event.event_date?.split('T')[0]}</td>
                          <td>{event.venue}</td>
                          <td>{event.city}</td>
                          <td>₹{event.ticket_price}</td>
                          <td>{event.event_time}</td>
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
                ) : (
                  <p>No events found.</p>
                )}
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
                      {bookingData.map((entry, index) => (
                        <tr key={index}>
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
                              {uniqueBookedEvents.map((evt, idx) => (
                                <tr key={idx}>
                                  <td>{evt.event_name}</td>
                                  <td>{evt.event_city}</td>
                                  <td>{evt.event_date}</td>
                                  <td><strong style={{ color: '#4e73df' }}>{evt.bookingsCount}</strong></td>
                                  <td>
                                    <button
                                      onClick={() => setSelectedEventForTickets(evt)}
                                      className="download-btn"
                                      style={{ padding: '4px 10px', fontSize: '0.8rem', background: '#4e73df' }}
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
                      </div>
                    </>
                  );
                } else {
                  const filtered = tickets.filter(t =>
                    t.event_name === selectedEventForTickets.event_name &&
                    t.event_city === selectedEventForTickets.event_city &&
                    t.event_date?.split('T')[0] === selectedEventForTickets.event_date
                  );
                  return (
                    <>
                      <div className="card-header" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                          <button
                            onClick={() => setSelectedEventForTickets(null)}
                            className="download-btn"
                            style={{ padding: '6px 12px', background: '#5a5c69' }}
                          >
                            <FaArrowLeft /> Back
                          </button>
                          <h3 style={{ margin: 0 }}>
                            Bookings: <span style={{ color: '#5a5c69' }}>{selectedEventForTickets.event_name}</span> ({selectedEventForTickets.event_city} - {selectedEventForTickets.event_date})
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
                                <th>ID</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Date Booked</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filtered.map((ticket, index) => (
                                <tr key={index}>
                                  <td>{ticket.id}</td>
                                  <td>{ticket.user_name}</td>
                                  <td>{ticket.phone_number}</td>
                                  <td>{ticket.email}</td>
                                  <td>{ticket.date_booked ? ticket.date_booked.split('T')[0] : '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p>No bookings found for this event.</p>
                        )}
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
    ticketPrice: prefillData?.ticketPrice || '',
    performerTicketPrice: prefillData?.performerTicketPrice || '',
    audienceTicketPrice: prefillData?.audienceTicketPrice || '',
    qrCode: null,
    ticketing_url: prefillData?.ticketing_url || '',
    eventTime: prefillData?.eventTime || '',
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
        <label>Ticket Price (INR)</label>
        <input type="number" name="ticketPrice" value={formData.ticketPrice} placeholder="Enter Price" onChange={handleChange} required />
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
        <label>QR Code Image (optional)</label>
        <input type="file" name="qrCode" accept="image/*" onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Ticketing URL (optional)</label>
        <input type="text" name="ticketing_url" value={formData.ticketing_url} placeholder="Enter external ticketing URL" onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>Event Time</label>
        <input type="time" name="eventTime" value={formData.eventTime} onChange={handleChange} required />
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
    ticketPrice: event.ticket_price,
    performerTicketPrice: event.performer_price || '',
    audienceTicketPrice: event.audience_price || '',
    qrCode: null,
    eventTime: event.event_time,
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
        <input type="text" name="ticketing_url" value={formData.ticketing_url} onChange={handleChange} />
      </div>
      <div className="form-group full-width">
        <label>Upload New Poster Image (Optional)</label>
        <input type="file" name="poster" accept="image/*" onChange={handleChange} />
        <small style={{ color: '#718096', marginTop: '4px' }}>Leave blank to keep existing poster.</small>
      </div>
      <button type="submit">Update Event</button>
    </form>
  );
};

export default AdminPanel;
