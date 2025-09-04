import React from "react";
import "../App.css";
import { FaPalette } from "react-icons/fa";
import { useAudioPlayer } from "../hooks/useClick";

const UploadImage = ({ handleOpenImgModal }) => {
  const playSound = useAudioPlayer();

  const handleUploadImage = () => {
    handleOpenImgModal();
    playSound();
  };

  return (
    <div className="upload-container">
      <div 
        className="upload-button" 
        onClick={handleUploadImage} 
        style={{
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '0.5rem'
        }}
      >
        <FaPalette/>
        <p style={{margin: 0}}>Giao diện</p>
      </div>
    </div>
  );
};

export default UploadImage;