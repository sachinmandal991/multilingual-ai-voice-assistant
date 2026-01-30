import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/announcements');
        setAnnouncements(data);
      } catch (error) {
        console.error('Error fetching announcements:', error);
      }
    };

    fetchAnnouncements();
    const interval = setInterval(fetchAnnouncements, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.container}>
      <h2>{t('announcements')}</h2>
      <ul style={styles.list}>
        {announcements.length === 0 ? (
          <li>{t('noAnnouncements')}</li>
        ) : (
          announcements.map((item, idx) => (
            <li key={idx}>{item.message}</li>
          ))
        )}
      </ul>
    </div>
  );
};

const styles = {
  container: {
    marginTop: '2rem',
    padding: '1rem',
    background: '#fefce8',
    border: '1px solid #facc15',
    borderRadius: '12px',
    color: '#78350f'
  },
  list: {
    paddingLeft: '1.2rem',
    margin: 0
  }
};

export default Announcements;
