import React from 'react';
import { Zap } from 'lucide-react';
import { API_BASE_URL } from '../../api/axiosConfig';

export const AdMediaRenderer = ({ ad, style = {}, className = '' }) => {
  if (!ad) return null;

  const getYoutubeVideoId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const getInstagramEmbedUrl = (url) => {
    if (!url) return null;
    // Remove query params and append embed
    const baseUrl = url.split('?')[0].replace(/\/$/, '');
    return `${baseUrl}/embed`;
  };

  if (ad.type === 'IMAGE') {
    if (ad.mediaUrl) {
      return (
        <img
          src={`${API_BASE_URL}${ad.mediaUrl}`}
          alt={ad.title}
          className={`w-100 h-100 object-fit-cover ${className}`}
          style={style}
        />
      );
    }
    // Fallback for image
    return (
      <div className={`bg-primary-light p-5 text-center d-flex flex-column justify-content-center align-items-center ${className}`} style={style}>
        <Zap size={48} className="text-primary mb-3" />
        <h3 className="h3 fw-black text-primary mb-2 uppercase">{ad.title}</h3>
        <p className="lead text-dark mb-0 fw-bold">{ad.description}</p>
      </div>
    );
  }

  if (ad.type === 'YOUTUBE') {
    const videoId = getYoutubeVideoId(ad.mediaUrl);
    if (!videoId) {
      return <div className="p-3 text-center text-danger bg-light">Invalid YouTube URL</div>;
    }
    return (
      <div className={`w-100 h-100 ${className}`} style={{ ...style, position: 'relative' }}>
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`}
          title={ad.title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        />
      </div>
    );
  }

  if (ad.type === 'INSTAGRAM') {
    const embedUrl = getInstagramEmbedUrl(ad.mediaUrl);
    return (
      <div className={`w-100 h-100 bg-white ${className}`} style={{ ...style, position: 'relative', overflow: 'hidden' }}>
        <iframe
          src={embedUrl}
          width="100%"
          height="100%"
          frameBorder="0"
          scrolling="no"
          allowTransparency="true"
          allow="encrypted-media"
          title={ad.title}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
        />
      </div>
    );
  }

  return null;
};
