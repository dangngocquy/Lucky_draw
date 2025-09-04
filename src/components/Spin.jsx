import React, { useEffect, useCallback, useRef } from "react";
import { notification } from "antd";
import ButtonSpin from "../assets/ButtonSpin";
import Bonus from '../assets/game-bonus.mp3';

const Spin = ({
  onSpin,
  slotNumbers,
  setSpinState,
  spinState,
  isAutoStopEnabled = false,
  isSpinLimitReached,
  userList,
}) => {
  const audioRef = useRef(new Audio(Bonus));

  const validateExcelData = useCallback(() => {
    const excelData = localStorage.getItem("excelUserList");
    const manualData = localStorage.getItem("userList");

    if (!excelData && !manualData) {
      notification.error({
        message: 'Thiếu dữ liệu',
        description: 'Vui lòng tải danh sách Excel lên trước khi quay.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
      return false;
    }

    if (excelData) {
      try {
        const parsedData = JSON.parse(excelData);
        if (!Array.isArray(parsedData) || parsedData.length === 0) {
          notification.error({
            message: 'Dữ liệu không hợp lệ',
            description: 'Định dạng dữ liệu Excel không đúng. Vui lòng kiểm tra lại.',
            placement: 'topRight',
            showProgress: true,
            pauseOnHover: true,
          });
          return false;
        }

        const invalidEntries = parsedData.some(entry => {
          const maSo = entry.maSo?.toString().trim();
          return !maSo || !/^\d+$/.test(maSo);
        });

        if (invalidEntries) {
          notification.error({
            message: 'Dữ liệu không hợp lệ',
            description: 'Một số mã số trong danh sách không hợp lệ. Vui lòng kiểm tra lại.',
            placement: 'topRight',
            showProgress: true,
            pauseOnHover: true,
          });
          return false;
        }
      } catch (error) {
        notification.error({
          message: 'Lỗi dữ liệu',
          description: 'Dữ liệu Excel bị lỗi. Vui lòng tải lại file.',
          placement: 'topRight',
          showProgress: true,
          pauseOnHover: true,
        });
        return false;
      }
    }

    return true;
  }, []);

  const handleSpin = useCallback(() => {
    if (spinState.isStopping || isSpinLimitReached) {
      if (isSpinLimitReached) {
        notification.warning({
          message: 'Thông báo',
          description: 'Đã đạt giới hạn số lượt quay.',
          placement: 'topRight',
          showProgress: true,
          pauseOnHover: true,
        });
      }
      return;
    }

    if (!spinState.isSpinning && !validateExcelData()) {
      return;
    }

    if (!spinState.isSpinning) {
      // Play sound only when starting to spin
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      
      setSpinState({
        isSpinning: true,
        isStopping: false,
        needsConfirmation: false,
        tempSelectedNumber: null
      });
      onSpin();
    } else if (!spinState.isStopping) {
      // Don't play sound when stopping
      setSpinState(prev => ({
        ...prev,
        isStopping: true,
        needsConfirmation: true
      }));
      onSpin();
    }
  }, [spinState, onSpin, validateExcelData, setSpinState, isSpinLimitReached]);

  const handleButtonClick = useCallback(() => {
    if (isSpinLimitReached) {
      notification.warning({
        message: 'Thông báo',
        description: 'Đã đạt giới hạn số lượt quay.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
      return;
    }
    handleSpin();
  }, [handleSpin, isSpinLimitReached]);

  useEffect(() => {
    if (isAutoStopEnabled && spinState.isSpinning && !spinState.isStopping) {
      const timeoutId = setTimeout(() => {
        setSpinState(prev => ({
          ...prev,
          isStopping: true,
          needsConfirmation: true
        }));
        onSpin();
      }, 5000);

      return () => clearTimeout(timeoutId);
    }
  }, [isAutoStopEnabled, spinState.isSpinning, spinState.isStopping, setSpinState, onSpin]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'PageUp' || e.key === 'PageDown') {
        e.preventDefault();
        if (isSpinLimitReached) {
          notification.warning({
            message: 'Thông báo',
            description: 'Đã đạt giới hạn số lượt quay cho giải thưởng này.',
            placement: 'topRight',
            showProgress: true,
            pauseOnHover: true,
          });
          return;
        }
        handleSpin();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSpin, isSpinLimitReached]);

  return (
    <div className="collection-btn" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
      <button
        onClick={handleButtonClick}
        className="ButtonSpin"
      >
        <ButtonSpin />
        <p style={{
          position: 'absolute',
          fontWeight: 700,
          fontSize: 22
        }} className="hieuungniso">
          {!spinState.isSpinning
            ? "Quay"
            : spinState.isStopping
              ? "Đang Dừng"
              : "Dừng"
          }
        </p>
      </button>
    </div>
  );
};

export default Spin;