import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import "../App.css";
import HeaderCoin from "../components/HeaderCoin";
import TextGiaiThuong from "../components/TextGiaiThuong";
import BodyCard from "../components/BodyCard";
import ButtonChangeBody from "../components/ButtonChangeBody";
import UploadImage from "../components/UploadImage";
import PresentBody from "../components/PresentBody";
import { RiSlideshow2Line } from "react-icons/ri";
import FormImg from "../components/FormImg";
import Background from "../assets/background.png";
import ButtonKetqua from "../components/ButtonKetqua";
import ListUser from "../components/ListUser";
import History from "../components/History";
import ButtonRoll from "../components/ButtonRoll";
import SumLuotQuay from "../components/SumLuotQuay";
import { setImage, getImage, deleteImage } from '../db';
import AWard from '../assets/award.png';
import { collection, getDocs, getFirestore } from 'firebase/firestore';
import { app } from '../config';
import { useAudioPlayer } from "../hooks/useClick";
import confetti from 'canvas-confetti';

const HomePage = () => {
  // State Management
  const [userList, setUserList] = useState([]);
  const [currentComponentIndex, setCurrentComponentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [buttonClickedImg, setButtonClickedImg] = useState(false);
  const [overlayComponentIndex, setOverlayComponentIndex] = useState(null);
  const [updateButtonChangeBody, setUpdateButtonChangeBody] = useState(false);
  const [showListUserModal, setShowListUserModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [autoStopConfig, setAutoStopConfig] = useState("off");
  const [headerCoins, setHeaderCoins] = useState([]);
  const [spinLimitReached, setSpinLimitReached] = useState(false);

  // Refs
  const spinCountRef = useRef(null);

  // Firebase Firestore
  const db = getFirestore(app);
  const playSound = useAudioPlayer();

  const triggerConfetti = useCallback(() => {
    var count = 200;
    var confettiDefaults = { origin: { y: 0.7 } };

    function fire(particleRatio, opts) {
      confetti({
        ...confettiDefaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });

    var duration = 15 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    var interval = setInterval(function () {
      var timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);

      var particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  }, []);

  // Fetch prize data from Firebase
  const fetchPrizes = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'Listgiaithuong'));
      const fetchedPrizes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        imgCard: AWard,
        tenGiaiThuong: doc.data().tenGiaiThuong,
        soGiaiThuong: doc.data().soGiaiThuong,
        HinhGiaiThuong: doc.data().HinhGiaiThuong,
        SPtrung: doc.data().SPtrung,
      }));
      setHeaderCoins(fetchedPrizes);
    } catch (error) {
      console.error("Error fetching prizes:", error);
    }
  }, [db]);

  // Initial data loading
  useEffect(() => {
    const fetchBackgroundImage = async () => {
      const storedBackgroundImage = await getImage('backgroundImage');
      setBackgroundImage(storedBackgroundImage || Background);
    };
    fetchBackgroundImage();
    fetchPrizes();

    const storedExcelData = localStorage.getItem("excelUserList");
    const storedManualData = localStorage.getItem("userList");
    const storedAutoStopConfig = localStorage.getItem("autoStopConfig");

    if (storedExcelData) {
      const parsedExcelData = JSON.parse(storedExcelData);
      const excelUserList = parsedExcelData.map(item => item.maSo);
      setUserList(excelUserList);
    } else if (storedManualData) {
      const numbers = storedManualData
        .split("\n")
        .filter((num) => num.trim() !== "")
        .map((num) => num.trim());
      setUserList(numbers);
    }

    setAutoStopConfig(storedAutoStopConfig || "off");
  }, [fetchPrizes]);

  // Event Handlers
  const handleUploadImage = async (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onloadend = async () => {
      await setImage('backgroundImage', reader.result);
      setBackgroundImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDeteleImg = async () => {
    await deleteImage('backgroundImage');
    setBackgroundImage(Background);
  };

  const handleChangeComponent = (index) => {
    setCurrentComponentIndex(index);
    setOverlayComponentIndex(index);
    setUpdateButtonChangeBody(!updateButtonChangeBody);
  };

  const handlePresentBodyClick = () => {
    setShowOverlay(true);
  };

  const handleOverlayClose = () => {
    playSound();
    setShowOverlay(false);
    setUpdateButtonChangeBody(!updateButtonChangeBody);
    if (document.fullscreenElement) {
      document.exitFullscreen().then(() => {
        triggerConfetti();
      });
    }
  };

  const handleOpenImgModal = () => setButtonClickedImg(true);
  const handleOpenHistoryModal = () => setShowHistoryModal(true);
  const handleCloseHistoryModal = () => setShowHistoryModal(false);
  const handleOpenListUserModal = () => setShowListUserModal(true);
  const handleCloseListUserModal = () => setShowListUserModal(false);
  const handleUserListUpdate = (newList) => setUserList(newList);

  // Current component data
  const currentComponent = useMemo(() => headerCoins[currentComponentIndex] || {}, [headerCoins, currentComponentIndex]);

  // Render Functions
  const renderContent = () => (
    <>
      <TextGiaiThuong text={currentComponent.tenGiaiThuong || ''} />
      <HeaderCoin
        imgCard={currentComponent.imgCard || AWard}
        isVisible={isVisible}
        setIsVisible={setIsVisible}
        number={null}
      />
      <ButtonChangeBody
        key={`main-${currentComponentIndex}`}
        items={headerCoins.map((item) => item.tenGiaiThuong)}
        onChangeComponent={handleChangeComponent}
        setIsVisible={setIsVisible}
        isVisible={isVisible}
        imgCard={currentComponent.imgCard || AWard}
        currentComponentIndex={overlayComponentIndex}
        numberSpin={currentComponent.soGiaiThuong || ''}
      />
      <BodyCard
        userList={userList}
        imgCard={currentComponent.imgCard || AWard}
        isVisible={isVisible}
        text={currentComponent.tenGiaiThuong || ''}
        setIsVisible={setIsVisible}
        isAutoStopEnabled={autoStopConfig === "on"}
        numberSpin={currentComponent.soGiaiThuong || ''}
        isSpinLimitReached={spinLimitReached}
        HinhGiaiThuong={currentComponent.HinhGiaiThuong || ''}
        SPtrung={currentComponent.SPtrung || ''}
        spinCountRef={spinCountRef}
        triggerConfetti={triggerConfetti}
      />
      <SumLuotQuay
        currentPrizeId={currentComponent.id}
        onSpinLimitReached={(isLimitReached) => setSpinLimitReached(isLimitReached)}
        ref={spinCountRef}
      />
    </>
  );

  // Main Render
  return (
    <div className="home-page" style={{ backgroundImage: `url(${backgroundImage})` }}>
      <div className="main-padding">
        <div className="container-fluid">
          <div className="row">
            {showOverlay ? (
              <div
                className="home-page"
                style={{
                  backgroundImage: `url(${backgroundImage})`,
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 0
                }}
              >
                <div className="main-padding">
                  <div className="container-fluid">
                    <div className="row">
                      <div>
                        <div className="upload-container screen__niso" onClick={handleOverlayClose}>
                          <div className="upload-button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            <RiSlideshow2Line />
                            <p style={{ margin: 0 }}>Thoát</p>
                          </div>
                        </div>
                        {renderContent()}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <>
                <div className="main-padding">
                  <div className="container-fluid">
                    <div className="row">
                      <div>
                        {renderContent()}
                        <div className="collection-btn">
                          <UploadImage handleOpenImgModal={handleOpenImgModal} />
                          <ButtonRoll handleOpenListUserModal={handleOpenListUserModal} />
                          <ButtonKetqua handleOpenHistoryModal={handleOpenHistoryModal} />
                          <PresentBody onClick={handlePresentBodyClick} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {buttonClickedImg && (
        <FormImg
          onUpdateImg={handleUploadImage}
          onClose={() => setButtonClickedImg(false)}
          onDelete={handleDeteleImg}
        />
      )}

      <ListUser
        visible={showListUserModal}
        onClose={handleCloseListUserModal}
        onUserListUpdate={handleUserListUpdate}
        onAutoStopConfigUpdate={(config) => {
          setAutoStopConfig(config ? "on" : "off");
          localStorage.setItem("autoStopConfig", config ? "on" : "off");
        }}
      />

      <History
        visible={showHistoryModal}
        onClose={handleCloseHistoryModal}
      />
    </div>
  );
};

export default HomePage;