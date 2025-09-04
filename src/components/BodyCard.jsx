import React, { useEffect, useState, useRef } from "react";
import Spin from "./Spin";
import "../App.css";
import { notification } from "antd";
import Happy from "./Happy";
import Quay from '../assets/Quay.mp3';
import QuayCham from '../assets/spinslow.mp3';
import Win from '../assets/win.mp3';
import LatThe from '../assets/lat-the.mp3';
import { useAudioPlayer } from "../hooks/useClick";

const BodyCard = ({
  userList,
  imgCard,
  text,
  setIsVisible,
  isAutoStopEnabled,
  isSpinLimitReached,
  numberSpin,
  spinCountRef,
  spinsData,
  HinhGiaiThuong,
  triggerConfetti,
  SPtrung,
  onSpinLimitReached
}) => {
  const [rolling, setRolling] = useState(false);
  const [spinState, setSpinState] = useState({
    isSpinning: false,
    isStopping: false,
    needsConfirmation: false,
    tempSelectedNumber: null
  });
  const [slotNumbers, setSlotNumbers] = useState(Array(5).fill("0"));
  const [slotStopStatus, setSlotStopStatus] = useState(Array(5).fill(false));
  const [getFinish, setFinish] = useState(false);
  const [slotItemVisible, setSlotItemVisible] = useState(true);
  const [usedNumbers, setUsedNumbers] = useState([]);
  const [isHappyVisible, setIsHappyVisible] = useState(false);
  const [currentSelectedNumber, setCurrentSelectedNumber] = useState(null);

  const quayAudioRef = useRef(new Audio(Quay));
  const quayChamAudioRef = useRef(new Audio(QuayCham));
  const winAudioRef = useRef(new Audio(Win));
  const latTheAudioRef = useRef(new Audio(LatThe));

  const initialArray = Array.from({ length: 10 }, (_, i) => i.toString());
  const playSound = useAudioPlayer();
  const AudioPick = () => {
    playSound();
  }

  useEffect(() => {
    const latTheAudio = latTheAudioRef.current;
    
    if (slotItemVisible) { 
      latTheAudio.play();
    } else {
      latTheAudio.pause();
      latTheAudio.currentTime = 0;
    }
  }, [slotItemVisible]);

  useEffect(() => {
    const quayAudio = quayAudioRef.current;
    const quayChamAudio = quayChamAudioRef.current;
    const winAudio = winAudioRef.current;
    const latTheAudio = latTheAudioRef.current;
  
    quayAudio.loop = true;
    quayChamAudio.loop = true;
  
    return () => {
      quayAudio.pause();
      quayAudio.currentTime = 0;
      quayChamAudio.pause();
      quayChamAudio.currentTime = 0;
      winAudio.pause();
      winAudio.currentTime = 0;
      latTheAudio.pause();
      latTheAudio.currentTime = 0;
    };
  }, []);

  useEffect(() => {
    const quayAudio = quayAudioRef.current;
    const quayChamAudio = quayChamAudioRef.current;

    if (rolling && !spinState.isStopping) {
      quayChamAudio.pause();
      quayChamAudio.currentTime = 0;
      quayAudio.play();
    } else if (rolling && spinState.isStopping) {
      quayAudio.pause();
      quayAudio.currentTime = 0;
      quayChamAudio.play();
    } else if (!rolling) {
      quayAudio.pause();
      quayAudio.currentTime = 0;
      quayChamAudio.pause();
      quayChamAudio.currentTime = 0;
    }
  }, [rolling, spinState.isStopping]);

  const getWeightedRandomNumber = (availableNumbers) => {
    try {
      const storedExcelData = JSON.parse(localStorage.getItem("excelUserList") || "[]");
      
      // Filter out already used numbers
      const validNumbers = availableNumbers.filter(num => !usedNumbers.includes(num));
      
      if (validNumbers.length === 0) {
        notification.warning({
          message: 'Hết Danh Sách Quay',
          description: 'Tất cả số trong danh sách đã được quay.',
          placement: 'topRight',
          showProgress: true,
          pauseOnHover: true,
        });
        return null;
      }
  
      const probabilityGroups = new Map(); 
      let maxProbability = 1;
  
      validNumbers.forEach(number => {
        const userData = storedExcelData.find(user => user.maSo === number);
        const probability = Math.min(Math.max(parseInt(userData?.tile) || 1, 1), 100);
        
        if (probability > maxProbability) {
          maxProbability = probability;
        }
  
        if (!probabilityGroups.has(probability)) {
          probabilityGroups.set(probability, []);
        }
        probabilityGroups.get(probability).push(number);
      });
  
      const highestProbNumbers = probabilityGroups.get(maxProbability);
      
      if (highestProbNumbers && highestProbNumbers.length > 0) {
        const randomIndex = Math.floor(Math.random() * highestProbNumbers.length);
        return highestProbNumbers[randomIndex];
      }
  
      const randomIndex = Math.floor(Math.random() * validNumbers.length);
      return validNumbers[randomIndex];
      
    } catch (error) {
      console.error("Error in weighted random selection:", error);
      return null;
    }
  };
  

  useEffect(() => {
    if (slotStopStatus.every(status => status)) {
      setTimeout(() => {
        setIsVisible(true);
        setFinish(true);
        const quayChamAudio = quayChamAudioRef.current;
        const winAudio = winAudioRef.current;
        quayChamAudio.pause();
        quayChamAudio.currentTime = 0;
        winAudio.play();
        setIsHappyVisible(true);
      }, 500);
    }
  }, [slotStopStatus, setIsVisible]);


  const handleReset = () => {
    setSpinState({
      isSpinning: false,
      isStopping: false,
      needsConfirmation: false,
      tempSelectedNumber: null
    });
    setSlotNumbers(Array(5).fill("0"));
    setSlotStopStatus(Array(5).fill(false));
    setIsHappyVisible(false);
    setRolling(false);
    setSlotItemVisible(true);
    setFinish(false);
    setCurrentSelectedNumber(null);

    const quayAudio = quayAudioRef.current;
    const quayChamAudio = quayChamAudioRef.current;
    const winAudio = winAudioRef.current;
    quayAudio.pause();
    quayAudio.currentTime = 0;
    quayChamAudio.pause();
    quayChamAudio.currentTime = 0;
    winAudio.pause();
    winAudio.currentTime = 0;
  };

  const rollSlots = () => {

    if (rolling) {
      slotNumbers.forEach((finalNumber, index) => {
        setTimeout(() => {
          setSlotStopStatus((prevStatus) => {
            const newStatus = [...prevStatus];
            newStatus[index] = true;
            return newStatus;
          });
        }, 1000 + index * 1000);
      });
      return;
    }

    if (getFinish) {
      handleReset();
      return;
    }

    const selectedNumber = getWeightedRandomNumber(userList);

    if (selectedNumber === null) {
      return; // Early return if no valid numbers are available
    }

    setSlotItemVisible(!slotItemVisible);
    setRolling(true);
    setSlotStopStatus(Array(5).fill(false));

    const newSlotNumbers = String(selectedNumber).padStart(5, "0").split("");
    setCurrentSelectedNumber(selectedNumber);
    setSlotNumbers(newSlotNumbers);
  };

  const result = spinState.result || slotNumbers.join('');

  const getUserDetails = () => {
    const storedExcelData = localStorage.getItem("excelUserList");
    if (storedExcelData) {
      const excelData = JSON.parse(storedExcelData);
      const userDetails = excelData.find(user => user.maSo === result);
      return userDetails || {};
    }
    return {};
  };

  const getSpeedForIndex = (index) => {
    const speeds = [2.8, 2.5, 1.8, 3.0, 2.0, 2.0];
    return speeds[index] || 0.2;
  };

  const getSpeedForQuayIndex = (index) => {
    const speeds = [1.5, 1.5, 1.0, 1.0, 1.5, 1.5];
    return speeds[index] || 2.0;
  };

  const SlotNumber = ({ number, rolling, slotHeight, index, stopped }) => {
    const slotRef = useRef(null);
    const [offset, setOffset] = useState(0);
    const animationRef = useRef(null);
    const numbers = Array.from({ length: 10 }, (_, i) => i.toString());

    useEffect(() => {
      if (rolling && !stopped) {
        let startTime;
        let currentOffset = 0;

        const animate = (timestamp) => {
          if (!startTime) startTime = timestamp;

          const progress = timestamp - startTime;
          const speedMultiplier = spinState.isStopping ? getSpeedForIndex(index) : getSpeedForQuayIndex(index);
          currentOffset = -(progress * speedMultiplier);

          setOffset(currentOffset % (slotHeight * 10));

          if (rolling && !stopped) {
            animationRef.current = requestAnimationFrame(animate);
          }
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
          if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
          }
        };
      } else if (stopped) {
        setOffset(0);
      }
    }, [rolling, stopped, slotHeight, index]);

    return (
      <div className="slot-container">
        {numbers.map((num, idx) => (
          <div
            key={idx}
            ref={idx === 0 ? slotRef : null}
            className="slot-number"
            style={{
              transform: `translateY(${offset}px)`,
              transition: stopped ? 'transform 0.5s ease-out' : 'none',
              height: `${slotHeight}px`
            }}
          >
            <span>{num}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <ul className={`slots`}>
        {slotNumbers.map((number, index) => (
          <li key={index} className="slot" onClick={AudioPick}>
            <div className={`flip-card ${rolling ? "slotMachineNoTransition" : ""}`}>
              <div className={`flip-card-inner ${slotItemVisible ? "flip-card-innerroll" : ""}`}>
                <div className={`slot-item ${slotItemVisible ? "" : "hide"}`}>
                  <div className="card-inner">
                    <img src={imgCard} alt="coin card" />
                    <p style={{ color: 'rgb(213, 110, 31)', fontSize: '1.5rem', fontWeight: 700, position: 'absolute' }}>{numberSpin}</p>
                  </div>
                </div>
                <div
                  className={`slotMachineContainer ${rolling && !slotStopStatus[index]
                    ? "rolling-animate"
                    : ""
                    }`}
                >
                  {rolling && !slotStopStatus[index] ? (
                    initialArray
                      .sort(() => Math.random() - 0.5)
                      .map((num, idx) => (
                        <SlotNumber
                          key={idx}
                          number={num}
                          rolling={rolling}
                          slotHeight={206}
                          index={index}
                        />
                      ))
                  ) : (
                    <div className="slot-number">{number}</div>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Spin
        onSpin={rollSlots}
        slotNumbers={slotNumbers}
        userList={userList}
        spinState={spinState}
        setSpinState={setSpinState}
        isAutoStopEnabled={isAutoStopEnabled}
        spinCountRef={spinCountRef}
        isSpinLimitReached={isSpinLimitReached}
      />
      {isHappyVisible && (
        <Happy
        text={text}
        slotNumbers={slotNumbers}
        spinState={spinState}
        handleConfirm={() => {
          if (currentSelectedNumber) {
            setUsedNumbers(prev => [...prev, currentSelectedNumber]);
          }
          handleReset();
        }}
        getUserDetails={getUserDetails}
        spinCountRef={spinCountRef}
        result={result}
        HinhGiaiThuong={HinhGiaiThuong}
        handleCancel={handleReset}
        SPtrung={SPtrung}
        spinsData={spinsData}
        onSpinLimitReached={onSpinLimitReached}
        setUsedNumbers={setUsedNumbers}
        currentSelectedNumber={currentSelectedNumber}
        triggerConfetti={triggerConfetti} // Thêm dòng này
      />
      )}
    </>
  );
};

export default BodyCard;