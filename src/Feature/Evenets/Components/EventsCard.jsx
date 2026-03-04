import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEvents } from '../EventSlice';


const EventsCard = ({ token }) => {
  const dispatch = useDispatch();
  const { events, loading, error } = useSelector((state) => state.events);

  useEffect(() => {
    if (token) {
      dispatch(fetchEvents(token));
    }
  }, [dispatch, token]);

  if (loading) return <p>Loading events...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      {events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        events.map((event) => (
          <div key={event.id} className="event-card">
            <h3>{event.location}</h3>
            <p>{event.description}</p>
            <p>{event.name}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default EventsCard;