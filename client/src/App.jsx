import {
  BarChart3,
  CalendarDays,
  Check,
  CircleDollarSign,
  ClipboardList,
  Compass,
  FileText,
  Filter,
  Globe2,
  Home,
  ListChecks,
  Lock,
  MapPin,
  Menu,
  NotebookPen,
  Plane,
  Plus,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserRound,
  LogOut
} from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { apiGet, apiPost } from './data.js';

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'trips', label: 'My Trips', icon: Plane },
  { id: 'discover', label: 'Discover', icon: Search },
  { id: 'community', label: 'Community', icon: Share2 },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'admin', label: 'Admin', icon: BarChart3 }
];

function EmptyState({ title, body, action }) {
  return (
    <section className="emptyState">
      <div className="emptyIcon"><Sparkles size={34} /></div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action && <div className="emptyAction">{action}</div>}
    </section>
  );
}

function TopBar({ active, setActive, user, onLogout, searchQuery, setSearchQuery }) {
  return (
    <header className="topbar">
      <div className="brand" onClick={() => setActive('home')}>
        <div className="brandIcon"><Compass size={24} /></div>
        <span>Traveloop</span>
      </div>
      <div className="topSearch">
        <Search size={18} color="var(--text-secondary)" />
        <input 
          type="text" 
          placeholder="Search destinations, trips..." 
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (e.target.value && active !== 'discover') {
              setActive('discover');
            }
          }}
        />
      </div>
      <div className="topActions">
        <button className="iconButton" onClick={() => setActive('profile')}><Settings size={18}/></button>
        <div className="userInfo" onClick={() => setActive('profile')} style={{ cursor: 'pointer' }}>
          <div className="avatarButton">{user?.firstName?.charAt(0) || 'U'}</div>
          <span>{user?.firstName}</span>
        </div>
        <button className="iconButton logoutBtn" title="Logout" onClick={onLogout}>
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

function Sidebar({ active, setActive, user }) {
  return (
    <aside className="sidebar">
      <div className="sidebarMenu">
        {navItems.map((item) => {
          if (item.id === 'admin' && !user?.isAdmin) return null;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`navItem ${active === item.id ? 'active' : ''}`}
              onClick={() => setActive(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="sidebarFooter">
      </div>
    </aside>
  );
}

function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="sectionTitle">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {action && <div className="titleAction">{action}</div>}
    </div>
  );
}

function LoginPanel({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('admin@travelloop.com');
  const [password, setPassword] = useState('Admin@1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/signup';
      const payload = isLogin ? { email, password } : { firstName, lastName, email, password };
      const res = await apiPost(endpoint, payload);
      localStorage.setItem('tl_token', res.token);
      onLogin(res.user);
    } catch (err) {
      setError(err.message || (isLogin ? 'Login failed' : 'Signup failed'));
    }
    setLoading(false);
  };

  return (
    <div className="authWrapper">
      <div className="authCard animated">
        <div className="authHeader">
          <div className="authIcon"><Compass size={40} /></div>
          <h2>{isLogin ? 'Welcome back' : 'Create an Account'}</h2>
          <p>{isLogin ? 'Sign in to your Traveloop account to continue' : 'Join Traveloop to start planning'}</p>
        </div>
        <form onSubmit={handleSubmit} className="authForm">
          {error && <div className="errorBanner">{error}</div>}
          
          {!isLogin && (
            <>
              <div className="inputGroup">
                <label>First Name</label>
                <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required />
              </div>
              <div className="inputGroup">
                <label>Last Name</label>
                <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} required />
              </div>
            </>
          )}

          <div className="inputGroup">
            <label>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="inputGroup">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="primaryButton fullWidth" disabled={loading}>
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button type="button" className="textBtn" style={{ marginLeft: '0.5rem' }} onClick={() => { setIsLogin(!isLogin); setError(''); }}>
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function HomeScreen({ setActive, cities, trips }) {
  return (
    <div className="screen fade-in">
      <section className="heroBand">
        <div className="heroBg"></div>
        <div className="heroOverlay">
          <span className="eyebrow">Your next adventure awaits</span>
          <h1>Explore the World</h1>
          <p>Plan itineraries, compare costs, and make memories.</p>
          <div className="heroActions">
            <button className="primaryButton large" onClick={() => setActive('discover')}>
              <Compass size={20} /> Discover Places
            </button>
            <button className="secondaryButton large" onClick={() => setActive('trips')}>
              <Plane size={20} /> My Trips
            </button>
          </div>
        </div>
      </section>

      <SectionTitle title="Top Destinations" action={<button className="textBtn" onClick={() => setActive('discover')}>View all</button>} />
      {cities.length > 0 ? (
        <div className="cityStrip">
          {cities.slice(0, 5).map((city) => (
            <article className="cityTile" key={city.id}>
              <img src={city.imageUrl || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80'} alt={city.name} />
              <div className="cityInfo">
                <h3>{city.name}</h3>
                <p>{city.country}</p>
              </div>
              <div className="cityBadge"><MapPin size={14}/> {city.region}</div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="Loading cities..." body="Fetching top destinations." />
      )}

      <SectionTitle title="Recent Trips" action={<button className="textBtn" onClick={() => setActive('trips')}>View all</button>} />
      {trips.length > 0 ? (
        <div className="tripGrid">
          {trips.slice(0, 3).map((trip) => <TripCard key={trip.id} trip={trip} onOpen={() => setActive('trips')} />)}
        </div>
      ) : (
        <EmptyState 
          title="No recent trips" 
          body="You haven't planned any trips yet." 
          action={<button className="primaryButton" onClick={() => setActive('trips')}><Plus size={18}/> Create Trip</button>} 
        />
      )}
    </div>
  );
}

function TripCard({ trip, onOpen }) {
  const pct = trip.budget > 0 ? Math.min(100, Math.round((trip.expenses?.reduce((acc, e) => acc + Number(e.amount), 0) || 0) / trip.budget * 100)) : 0;
  
  return (
    <article className="wirePanel tripCard">
      <div className="cardHeader">
        <span className={`statusPill status-${trip.status.toLowerCase()}`}>{trip.status}</span>
        <span className="tripDate">{new Date(trip.startDate).toLocaleDateString()}</span>
      </div>
      <div className="cardBody">
        <h3>{trip.name}</h3>
        <p>{trip.description || 'No description provided.'}</p>
      </div>
      <div className="budgetSection">
        <div className="budgetHeader">
          <span>Budget Usage</span>
          <span>{pct}%</span>
        </div>
        <div className="progressTrack"><span style={{ width: `${pct}%` }} /></div>
      </div>
      <div className="cardFooter">
        <button className="primaryButton small" onClick={onOpen}>View Details</button>
      </div>
    </article>
  );
}

function DiscoverScreen({ cities, activities, publicTrips, user, setUser, onCloneTrip, onOpenTrip, onOpenCreateTrip, searchQuery }) {
  const [cloningId, setCloningId] = useState(null);

  const handleSaveCity = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiPost(`/discovery/cities/${id}/save`, {});
      const newSaved = res.saved
        ? [...(user?.savedDestinations || []), { cityId: id }]
        : (user?.savedDestinations || []).filter(sd => sd.cityId !== id);
      setUser({ ...user, savedDestinations: newSaved });
    } catch(err) { console.error(err); }
  };
  
  const handleSaveActivity = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await apiPost(`/discovery/activities/${id}/save`, {});
      const newSaved = res.saved
        ? [...(user?.savedActivities || []), { activityId: id }]
        : (user?.savedActivities || []).filter(sa => sa.activityId !== id);
      setUser({ ...user, savedActivities: newSaved });
    } catch(err) { console.error(err); }
  };

  const filteredCities = searchQuery 
    ? cities.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.country.toLowerCase().includes(searchQuery.toLowerCase()))
    : cities;

  const filteredActivities = searchQuery
    ? activities.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.type.toLowerCase().includes(searchQuery.toLowerCase()))
    : activities;

  const filteredPublicTrips = searchQuery
    ? publicTrips.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : publicTrips;

  return (
    <div className="screen fade-in">
      <SectionTitle eyebrow="Discover" title="Find your next stop" action={<button className="primaryButton" onClick={onOpenCreateTrip}><Plus size={18}/> New Trip</button>} />
      
      {filteredPublicTrips.length > 0 && (
        <>
          <h3 className="subHeading" style={{ marginTop: '0' }}>Curated Packages</h3>
          <div className="tripGrid">
            {filteredPublicTrips.map(trip => <TripCard key={trip.id} trip={trip} onOpen={() => onOpenTrip(trip)} />)}
          </div>
        </>
      )}

      <h3 className="subHeading mt-xl">Popular Cities</h3>
      <div className="resultsGrid">
        {filteredCities.length > 0 ? filteredCities.map((city) => (
          <article className="wirePanel resultItem" key={city.id}>
            <div className="imgWrap">
              <img src={city.imageUrl || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80'} alt={city.name} />
            </div>
            <div className="resultContent">
              <h3>{city.name}, {city.country}</h3>
              <p>{city.region}</p>
              <div className="tagRow">
                <span className="tag">Pop: {city.popularity}/100</span>
                <span className="tag">Cost: {city.costIndex}/100</span>
              </div>
            </div>
            {(() => {
              const isSaved = (user?.savedDestinations || []).some(sd => sd.cityId === city.id);
              return (
                <button className="actionBtn" style={{ background: isSaved ? 'var(--accent-primary)' : '', color: isSaved ? '#000' : '' }} onClick={(e) => handleSaveCity(e, city.id)}>
                  {isSaved ? <Check size={18} /> : <Plus size={18} />}
                </button>
              );
            })()}
          </article>
        )) : <EmptyState title="No cities found" body="Unable to fetch destinations." />}
      </div>

      <h3 className="subHeading mt-xl">Top Activities</h3>
      <div className="resultsGrid">
        {filteredActivities.length > 0 ? filteredActivities.map((activity) => (
          <article className="wirePanel resultItem compact" key={activity.id}>
            <div className="resultContent">
              <div className="typeLabel">{activity.type}</div>
              <h3>{activity.title}</h3>
              <p>{activity.city?.name} • {activity.durationMin} mins</p>
            </div>
            <div className="resultAction">
              <strong className="cost">${activity.baseCost}</strong>
              {(() => {
                const isSaved = (user?.savedActivities || []).some(sa => sa.activityId === activity.id);
                return (
                  <button className="actionBtn" style={{ background: isSaved ? 'var(--accent-primary)' : '', color: isSaved ? '#000' : '' }} onClick={(e) => handleSaveActivity(e, activity.id)}>
                    {isSaved ? <Check size={18} /> : <Plus size={18} />}
                  </button>
                );
              })()}
            </div>
          </article>
        )) : <EmptyState title="No activities found" body="Unable to fetch activities." />}
      </div>
    </div>
  );
}

function TripsScreen({ trips, onTripCreated, onOpenTrip, user }) {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', startDate: '', endDate: '', budget: '', isPublic: false });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, budget: Number(formData.budget) };
      if (!user?.isAdmin) delete payload.isPublic;
      const trip = await apiPost('/trips', payload);
      onTripCreated(trip);
      setIsCreating(false);
    } catch(err) { alert(err.message); }
  };

  return (
    <div className="screen fade-in">
      <SectionTitle title="My Trips" action={<button className="primaryButton" onClick={() => setIsCreating(true)}><Plus size={18}/> New Trip</button>} />
      {trips.length > 0 ? (
        <div className="tripGrid">
          {trips.map(trip => <TripCard key={trip.id} trip={trip} onOpen={() => onOpenTrip(trip)} />)}
        </div>
      ) : (
        <EmptyState title="No trips yet" body="Start planning your next adventure today." action={<button className="primaryButton" onClick={() => setIsCreating(true)}>Plan Trip</button>}/>
      )}

      {isCreating && (
        <div className="modalOverlay">
          <div className="modalContent animated">
            <div className="modalHeader">
              <h3>Create New Trip</h3>
              <button className="closeBtn" onClick={() => setIsCreating(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate} className="authForm">
              <div className="inputGroup">
                <label>Trip Name</label>
                <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="inputGroup">
                <label>Description</label>
                <textarea rows="3" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'white', padding: '1rem', width: '100%', resize: 'vertical' }} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="inputGroup"><label>Start Date</label><input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})}/></div>
                <div className="inputGroup"><label>End Date</label><input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})}/></div>
              </div>
              <div className="inputGroup">
                <label>Budget (USD)</label>
                <input type="number" min="0" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} required />
              </div>
              {user?.isAdmin && (
                <div className="inputGroup" style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <input type="checkbox" style={{ width: 'auto' }} checked={formData.isPublic} onChange={e => setFormData({...formData, isPublic: e.target.checked})} />
                  <label>Make Public Package (Visible in Discover)</label>
                </div>
              )}
              <div className="formActions">
                <button type="button" className="secondaryButton" onClick={() => setIsCreating(false)}>Cancel</button>
                <button type="submit" className="primaryButton">Create Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TripDetailsScreen({ tripId, onBack, user, onCloneTrip }) {
  const [trip, setTrip] = useState(null);
  const [cloning, setCloning] = useState(false);

  useEffect(() => {
    if (tripId) {
      apiGet(`/trips/${tripId}`).then(setTrip).catch(console.error);
    }
  }, [tripId]);

  if (!trip) return <div className="screen"><EmptyState title="Loading trip..." body="Fetching itinerary details."/></div>;

  const isOwner = trip.ownerId === user?.id;
  const pct = trip.budget > 0 ? Math.min(100, Math.round((trip.expenses?.reduce((acc, e) => acc + Number(e.amount), 0) || 0) / trip.budget * 100)) : 0;

  const handleClone = async () => {
    setCloning(true);
    try {
      const cloned = await apiPost(`/trips/${trip.id}/clone`, {});
      onCloneTrip(cloned);
    } catch(e) { alert(e.message); setCloning(false); }
  };

  return (
    <div className="screen fade-in">
      <button className="textBtn" onClick={onBack} style={{ alignSelf: 'flex-start' }}>← Back</button>
      <section className="heroBand" style={{ minHeight: '220px', padding: '2rem' }}>
        <div className="heroBg" style={{ backgroundImage: `url(${trip.coverPhotoUrl || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80'})`}}></div>
        <div className="heroOverlay">
          <span className="eyebrow">{trip.status}</span>
          <h2>{trip.name}</h2>
          <p style={{ margin: 0 }}>{new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</p>
          {!isOwner && (
            <div style={{ marginTop: '1.5rem' }}>
              <button className="primaryButton" onClick={handleClone} disabled={cloning}>{cloning ? 'Adding...' : 'Add to My Trips'}</button>
            </div>
          )}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div>
          <SectionTitle title="Itinerary Notes" />
          <div className="wirePanel">
            <p style={{ color: 'var(--text-secondary)' }}>{trip.description || "No description provided for this journey."}</p>
            {trip.stops?.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Planned Stops:</h4>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
                  {trip.stops.map(s => <li key={s.id}>{s.city.name}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div>
          <SectionTitle title="Budget Summary" />
          <div className="wirePanel">
            <div className="budgetHeader">
              <span style={{ fontSize: '1.2rem' }}>Total Budget</span>
              <strong style={{ fontSize: '1.2rem', color: 'var(--accent-primary)' }}>${trip.budget}</strong>
            </div>
            {isOwner ? (
              <>
                <div className="progressTrack" style={{ margin: '1rem 0' }}><span style={{ width: `${pct}%` }} /></div>
                <p style={{ color: 'var(--text-secondary)' }}>{pct}% of your budget used.</p>
              </>
            ) : (
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Estimated cost of trip. Expenses are uniquely tracked per user.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommunityScreen({ posts, trips, onPostCreated }) {
  const [isPosting, setIsPosting] = useState(false);
  const [formData, setFormData] = useState({ title: '', body: '', tripId: '', rating: 0, imageUrl: '' });

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      const newPost = await apiPost('/public/community', formData);
      onPostCreated(newPost);
      setIsPosting(false);
      setFormData({ title: '', body: '', tripId: '', rating: 0, imageUrl: '' });
    } catch(err) { alert(err.message); }
  };

  return (
    <div className="screen">
      <SectionTitle title="Community Updates" action={<button className="primaryButton" onClick={() => setIsPosting(true)}><Share2 size={18}/> Share Post</button>} />
      <div className="resultsGrid">
        {posts.length > 0 ? posts.map(post => (
          <article className="wirePanel" key={post.id}>
            <div className="cardHeader" style={{ marginBottom: '1rem' }}>
              <div className="userInfo">
                <div className="avatarButton" style={{ width: '32px', height: '32px' }}>{post.user?.firstName?.charAt(0)}</div>
                <span>{post.user?.firstName} {post.user?.lastName}</span>
              </div>
              <span className="tripDate">{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            
            {post.imageUrl && (
              <div style={{ width: '100%', height: '200px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginTop: '0.5rem', marginBottom: '1rem' }}>
                <img src={post.imageUrl} alt="Review" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            
            <div>
              <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {post.title}
                {post.rating > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', color: '#fbbf24', gap: '2px', fontSize: '0.875rem' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} fill={i < post.rating ? '#fbbf24' : 'none'} stroke={i < post.rating ? '#fbbf24' : 'currentColor'} />
                    ))}
                  </span>
                )}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{post.body}</p>
              {post.trip && (
                <div className="tagRow" style={{ marginTop: '1rem' }}>
                  <span className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Plane size={12}/> {post.trip.name}
                  </span>
                </div>
              )}
            </div>
          </article>
        )) : <EmptyState title="No community posts" body="Check back later for updates from fellow travelers." />}
      </div>

      {isPosting && (
        <div className="modalOverlay">
          <div className="modalContent animated">
            <div className="modalHeader">
              <h3>Create Review or Post</h3>
              <button className="closeBtn" onClick={() => setIsPosting(false)}>✕</button>
            </div>
            <form onSubmit={handlePost} className="authForm">
              <div className="inputGroup">
                <label>Post Title</label>
                <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="inputGroup">
                <label>Rating (Optional)</label>
                <div style={{ display: 'flex', gap: '0.5rem', cursor: 'pointer', color: '#fbbf24' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      size={24} 
                      fill={i < formData.rating ? '#fbbf24' : 'none'} 
                      stroke={i < formData.rating ? '#fbbf24' : 'currentColor'}
                      onClick={() => setFormData({...formData, rating: i + 1})}
                    />
                  ))}
                  {formData.rating > 0 && <button type="button" className="textBtn" style={{ fontSize: '0.8rem', marginLeft: 'auto' }} onClick={() => setFormData({...formData, rating: 0})}>Clear</button>}
                </div>
              </div>
              <div className="inputGroup">
                <label>Message / Review</label>
                <textarea rows="4" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'white', padding: '1rem', width: '100%', resize: 'vertical' }} value={formData.body} onChange={e => setFormData({...formData, body: e.target.value})} required />
              </div>
              <div className="inputGroup">
                <label>Image URL (Optional)</label>
                <input type="url" placeholder="https://example.com/photo.jpg" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
              </div>
              <div className="inputGroup">
                <label>Attach a Trip (Optional)</label>
                <select style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'white', padding: '0.875rem 1rem', width: '100%' }} value={formData.tripId} onChange={e => setFormData({...formData, tripId: e.target.value})}>
                  <option value="">No trip attached</option>
                  {trips.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="formActions">
                <button type="button" className="secondaryButton" onClick={() => setIsPosting(false)}>Cancel</button>
                <button type="submit" className="primaryButton">Publish Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileScreen({ user, trips, onLogout, onUpdateUser, onOpenTrip, cities, activities }) {
  const preplannedTrips = trips.filter(t => ['UPCOMING', 'DRAFT', 'ONGOING'].includes(t.status));
  const previousTrips = trips.filter(t => ['COMPLETED'].includes(t.status));

  const savedCityList = (cities || []).filter(c => user?.savedDestinations?.some(sd => sd.cityId === c.id));
  const savedActivityList = (activities || []).filter(a => user?.savedActivities?.some(sa => sa.activityId === a.id));

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '', city: user?.city || '' });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const updated = await apiPost('/auth/me', formData, 'PATCH');
      onUpdateUser(updated);
      setIsEditing(false);
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="screen fade-in">
      <SectionTitle title="User Profile Pages" />
      
      <div className="wirePanel" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div className="avatarButton" style={{ width: '120px', height: '120px', fontSize: '3.5rem', flexShrink: 0 }}>
          {user?.firstName?.charAt(0)}
        </div>
        <div style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', justifyContent: 'center' }}>
          <div>
            <h2>{user?.firstName} {user?.lastName}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{user?.email}</p>
            <div className="tagRow">
              <span className="tag">{user?.isAdmin ? 'Admin User' : 'Standard User'}</span>
              <span className="tag"><MapPin size={12}/> {user?.city || 'Location not set'}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button className="primaryButton small" onClick={() => setIsEditing(true)}>Edit Information</button>
            <button className="secondaryButton small logoutBtn" onClick={onLogout}><LogOut size={16}/> Logout</button>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="modalOverlay">
          <div className="modalContent animated">
            <div className="modalHeader">
              <h3>Edit Profile</h3>
              <button className="closeBtn" onClick={() => setIsEditing(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="authForm">
              <div className="inputGroup">
                <label>First Name</label>
                <input value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} required />
              </div>
              <div className="inputGroup">
                <label>Last Name</label>
                <input value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} required />
              </div>
              <div className="inputGroup">
                <label>City</label>
                <input value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
              </div>
              <div className="formActions">
                <button type="button" className="secondaryButton" onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="submit" className="primaryButton">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {savedCityList.length > 0 && (
        <>
          <SectionTitle title="Saved Destinations" />
          <div className="cityStrip" style={{ marginBottom: '2rem' }}>
            {savedCityList.map((city) => (
              <article className="cityTile" key={city.id}>
                <img src={city.imageUrl || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80'} alt={city.name} />
                <div className="cityInfo">
                  <h3>{city.name}</h3>
                  <p>{city.country}</p>
                </div>
                <div className="cityBadge"><MapPin size={14}/> {city.region}</div>
              </article>
            ))}
          </div>
        </>
      )}

      {savedActivityList.length > 0 && (
        <>
          <SectionTitle title="Saved Activities" />
          <div className="resultsGrid" style={{ marginBottom: '2rem' }}>
            {savedActivityList.map((activity) => (
              <article className="wirePanel resultItem compact" key={activity.id}>
                <div className="resultContent">
                  <div className="typeLabel">{activity.type}</div>
                  <h3>{activity.title}</h3>
                  <p>{activity.city?.name} • {activity.durationMin} mins</p>
                </div>
                <div className="resultAction">
                  <strong className="cost">${activity.baseCost}</strong>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <SectionTitle title="Preplanned Trips" />
      {preplannedTrips.length > 0 ? (
        <div className="tripGrid">
          {preplannedTrips.map(trip => <TripCard key={trip.id} trip={trip} onOpen={() => onOpenTrip(trip)} />)}
        </div>
      ) : (
        <EmptyState title="No preplanned trips" body="You don't have any upcoming or ongoing trips scheduled." />
      )}

      <SectionTitle title="Previous Trips" />
      {previousTrips.length > 0 ? (
        <div className="tripGrid">
          {previousTrips.map(trip => <TripCard key={trip.id} trip={trip} onOpen={() => onOpenTrip(trip)} />)}
        </div>
      ) : (
        <EmptyState title="No previous trips" body="Your completed journeys will appear here." />
      )}
    </div>
  );
}

function AdminScreen() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiGet('/admin/analytics')
      .then(setStats)
      .catch(console.error);
  }, []);

  if (!stats) return <div className="screen"><EmptyState title="Loading admin stats..." body="Please wait."/></div>;

  return (
    <div className="screen fade-in">
      <SectionTitle title="Admin Dashboard" />
      <div className="statsGrid">
        <div className="statCard">
          <div className="statIcon"><UserRound size={24}/></div>
          <div className="statInfo">
            <h3>{stats.users}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon"><Plane size={24}/></div>
          <div className="statInfo">
            <h3>{stats.trips}</h3>
            <p>Total Trips</p>
          </div>
        </div>
        <div className="statCard">
          <div className="statIcon"><Share2 size={24}/></div>
          <div className="statInfo">
            <h3>{stats.publicTrips}</h3>
            <p>Public Trips</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [active, setActive] = useState('home');
  const [user, setUser] = useState(null);
  
  // Data state
  const [cities, setCities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [trips, setTrips] = useState([]);
  const [community, setCommunity] = useState([]);
  const [publicTrips, setPublicTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('tl_token');
    if (token) {
      apiGet('/auth/me').then(setUser).catch(() => setUser({ firstName: 'User' }));
    }
  }, []);

  useEffect(() => {
    if (user) {
      apiGet('/discovery/cities').then(setCities).catch(console.error);
      apiGet('/discovery/activities').then(setActivities).catch(console.error);
      apiGet('/discovery/trips').then(setPublicTrips).catch(console.error);
      apiGet('/trips').then(setTrips).catch(console.error);
      apiGet('/public/community').then(setCommunity).catch(console.error);
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('tl_token');
    setUser(null);
  };

  if (!user) {
    return <LoginPanel onLogin={setUser} />;
  }

  const handleOpenTrip = (trip) => {
    setSelectedTripId(trip.id);
    setActive('trip_details');
  };

  const renderScreen = () => {
    switch (active) {
      case 'home': return <HomeScreen setActive={setActive} cities={cities} trips={trips} />;
      case 'discover': return <DiscoverScreen cities={cities} activities={activities} publicTrips={publicTrips} user={user} setUser={setUser} onCloneTrip={(t) => { setTrips([...trips, t]); setActive('trips'); }} onOpenTrip={handleOpenTrip} onOpenCreateTrip={() => setActive('trips')} searchQuery={searchQuery} />;
      case 'trips': return <TripsScreen trips={trips} onTripCreated={(t) => setTrips([...trips, t])} onOpenTrip={handleOpenTrip} user={user} />;
      case 'trip_details': return <TripDetailsScreen tripId={selectedTripId} onBack={() => setActive('trips')} user={user} onCloneTrip={(t) => { setTrips([...trips, t]); setActive('trips'); }} />;
      case 'community': return <CommunityScreen posts={community} trips={trips} onPostCreated={(p) => setCommunity([p, ...community])} />;
      case 'profile': return <ProfileScreen user={user} trips={trips} onLogout={handleLogout} onUpdateUser={setUser} onOpenTrip={handleOpenTrip} cities={cities} activities={activities} />;
      case 'admin': return <AdminScreen />;
      default: return <div className="screen"><EmptyState title="Coming soon" body={`The ${active} feature is under construction.`}/></div>;
    }
  };

  return (
    <div className="appShell">
      <Sidebar active={active} setActive={setActive} user={user} />
      <main className="mainPanel">
        <TopBar active={active} setActive={setActive} user={user} onLogout={handleLogout} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <div className="contentArea">
          {renderScreen()}
        </div>
      </main>
    </div>
  );
}

export default App;
