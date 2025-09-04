// PresentBody.jsx
import React, { useEffect, useCallback } from "react";
import { RiSlideshow2Line } from "react-icons/ri";
import { notification } from "antd";
import { useAudioPlayer } from "../hooks/useClick";

const PresentBody = ({ onClick }) => {
  const playSound = useAudioPlayer();
  
  const handleClick = useCallback(() => {
    onClick();
    playSound();
    if (document.fullscreenEnabled) {
      document.documentElement.requestFullscreen();
    } else {
      notification.error({
        message: 'Fullscreen không được hỗ trợ trên thiết bị này.',
        description: 'Vui lòng kiểm tra lại thiết bị của bạn.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  }, [onClick, playSound]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F11') {
        e.preventDefault();
        handleClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClick]);

  return (
    <div className="upload-container">
      <div 
        className="upload-button" 
        onClick={handleClick} 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '0.5rem' 
        }}
      >
        <RiSlideshow2Line />
        <p style={{ margin: 0 }}>Trình chiếu</p>
      </div>
    </div>
  );
};

export default PresentBody;