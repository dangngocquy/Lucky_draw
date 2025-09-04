// Happy.jsx
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ChucMung from '../assets/ChucMung';
import HappyMung from '../assets/ani.webp';
import { notification } from 'antd';

const Happy = ({
  text,
  spinState,
  SPtrung,
  handleConfirm,
  handleCancel,
  result,
  getUserDetails,
  spinCountRef,
  HinhGiaiThuong,
  setUsedNumbers,
  triggerConfetti // Nhận hàm triggerConfetti từ props
}) => {
  useEffect(() => {
    triggerConfetti(); // Gọi hàm triggerConfetti khi component được hiển thị
  }, [triggerConfetti]);
  const { hoTen, phongBan } = getUserDetails();
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const handleConfirmWithHistory = useCallback(async () => {
    try {
      if (spinCountRef.current) {
        const success = await spinCountRef.current.incrementSpinCount();
        if (!success) {
          notification.warning({
            message: 'Không thể tăng số lượt quay',
            description: 'Đã đạt giới hạn số lượt quay cho giải này.',
            placement: 'topRight',
            showProgress: true,
            pauseOnHover: true,
          });
          return;
        }
      }

      setUsedNumbers(prev => [...prev, spinState.tempSelectedNumber]);

      const historyEntry = {
        id: Date.now(),
        prize: text,
        name: hoTen,
        code: result,
        department: phongBan,
        date: new Date().toISOString()
      };

      const storedHistory = localStorage.getItem('spinHistory');
      const historyData = storedHistory ? JSON.parse(storedHistory) : [];
      historyData.push(historyEntry);
      localStorage.setItem('spinHistory', JSON.stringify(historyData));

      handleConfirm();
    } catch (error) {
      console.error('Lỗi khi xác nhận kết quả:', error);
      notification.error({
        message: 'Lỗi',
        description: 'Có lỗi xảy ra khi lưu kết quả. Vui lòng thử lại.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  }, [spinCountRef, handleConfirm, spinState.tempSelectedNumber, text, result, hoTen, phongBan, setUsedNumbers]);

  const handleSkip = useCallback(() => {
    handleCancel();
  }, [handleCancel]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleConfirmWithHistory();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleSkip();
      } else {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleConfirmWithHistory, handleSkip]);

  useEffect(() => {
    if (HinhGiaiThuong) {
      const img = new Image();
      img.onload = () => {
        setIsImageLoaded(true);
      };
      img.src = HinhGiaiThuong;
    }
  }, [HinhGiaiThuong]);

  const userDetail = useMemo(() => `${hoTen} ${phongBan ? `tại ${phongBan}` : ''}`, [hoTen, phongBan]);

  return (
    <div className="Modal">
      <img src={HappyMung} alt="Niso" className='Happy__niso_mung' />
      <div className='box__Modal'>
        <ChucMung />
        {userDetail && (
          <span className="MDH1" style={{ marginBottom: '1.5rem' }}>
            {userDetail}
          </span>
        )}
        <h2 className='MDH2' style={{ marginBottom: '1.5rem' }}> Mã NV: {result}</h2>
        <h2 className='MDH3'>Đã trúng {text}</h2>

        {HinhGiaiThuong && (
          <img
            src={HinhGiaiThuong}
            alt='giaithuong'
            className={`giaithuong ${isImageLoaded ? 'loaded' : 'loading'}`}
            style={{ transition: 'opacity 0.3s', opacity: isImageLoaded ? 1 : 0 }}
          />
        )}
        {SPtrung && (
          <div className="MDH4" style={{ marginTop: '1.5rem' }}>
            {SPtrung}
          </div>
        )}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1.5rem',
          marginBottom: '2rem',
          marginTop: '2rem'
        }}>
          <button
            onClick={handleConfirmWithHistory}
            className="Xac_nhan"
          >
            Xác Nhận
          </button>
          <button
            onClick={handleSkip}
            className="Bo_qua"
          >
            Bỏ qua
          </button>
        </div>
      </div>
    </div>
  );
};

export default Happy;