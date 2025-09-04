import React from "react";
import { IoMdSettings } from "react-icons/io";
import { useAudioPlayer } from "../hooks/useClick";

const ButtonRoll = ({handleOpenListUserModal}) => {
  const playSound = useAudioPlayer();
  const handleClick = () => {
    handleOpenListUserModal();
    playSound();
  };
  return (
    <div className="upload-container" onClick={handleClick}>
    <div htmlFor="upload" className="upload-button" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}}>
      <IoMdSettings/>
      <p style={{margin: 0}}>Cài đặt</p>
    </div>
    </div>
  );
};
export default ButtonRoll;
