import React, { useState, useEffect, useCallback } from "react";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import Pick from '../assets/pick.mp3';

const ButtonChangeBody = ({ items, onChangeComponent, setIsVisible, currentComponentIndex, imgCard, numberSpin }) => {
  const [currentIndex, setCurrentIndex] = useState(
    currentComponentIndex != null ? currentComponentIndex : 0
);

  const handlePrev = useCallback(() => {
    const newIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    onChangeComponent(newIndex);
    setIsVisible(false);
    playSound();
  }, [currentIndex, items.length, onChangeComponent, setIsVisible]);

  const handleNext = useCallback(() => {
    const newIndex = currentIndex === items.length - 1 ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
    onChangeComponent(newIndex);
    setIsVisible(false);
    playSound();
  }, [currentIndex, items.length, onChangeComponent, setIsVisible]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        playSound();
        if (e.key === 'ArrowRight') {
          handlePrev();
        } else {
          handleNext(); 
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlePrev, handleNext]);

  const playSound = () => {
    const audio = new Audio(Pick);
    audio.play();
  };

  return (
    <div className="block-section-head-actions" style={{marginTop: 28, paddingBottom: 28}}>
      <div className="rank__niso">
        <KeyboardArrowLeftIcon className="icon-keyboard" onClick={() => { handlePrev(); playSound(); }}/>
        {/* {items[currentIndex]} */}
        <img src={imgCard} alt="coin" width={75} height={80}></img>
        <p style={{color: 'rgb(213, 110, 31)', fontSize: '1.5rem', fontWeight: 700, position: 'absolute'}}>{numberSpin}</p>
        <KeyboardArrowRightIcon className="icon-keyboard" onClick={() => { handleNext(); playSound(); }}/>
      </div>
    </div>
  );
};
export default ButtonChangeBody;
