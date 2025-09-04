import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { app } from '../config';

const SumLuotQuay = React.forwardRef(({ currentPrizeId, onSpinLimitReached }, ref) => {
  const [spinsData, setSpinsData] = useState({
    totalSpins: 0,
    maxSpins: 0,
    prizeName: ''
  });
  
  // Add a flag to prevent double increment
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchSpinsData = useCallback(async () => {
    if (!currentPrizeId) return;
    
    const db = getFirestore(app);
    const STORAGE_KEY = `prize_spins_${currentPrizeId}`;
    
    try {
      const prizeRef = doc(db, 'Listgiaithuong', currentPrizeId);
      const prizeSnap = await getDoc(prizeRef);
      
      if (!prizeSnap.exists()) {
        console.error('Prize does not exist');
        return;
      }
      
      const prizeData = prizeSnap.data();
      const maxSpins = prizeData?.soLuotQuay || 0;
      const prizeName = prizeData?.tenGiaiThuong || '';
      
      const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const totalSpins = storedData.totalSpins || 0;
      
      setSpinsData({
        totalSpins,
        maxSpins,
        prizeName
      });
      
      const isLimitReached = totalSpins >= maxSpins;
      onSpinLimitReached(isLimitReached);
    } catch (error) {
      console.error("Error fetching spins data:", error);
      setSpinsData({ totalSpins: 0, maxSpins: 0, prizeName: '' });
    }
  }, [currentPrizeId, onSpinLimitReached]);

  useEffect(() => {
    fetchSpinsData();
  }, [fetchSpinsData]);

  const incrementSpinCount = useCallback(async () => {
    if (!currentPrizeId || isProcessing) return false;
    
    try {
      setIsProcessing(true);
      const STORAGE_KEY = `prize_spins_${currentPrizeId}`;
      const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const currentSpins = storedData.totalSpins || 0;
  
      if (currentSpins >= spinsData.maxSpins) {
        return false;
      }
  
      const newData = {
        ...storedData,
        totalSpins: currentSpins + 1
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  
      await fetchSpinsData();
      return true;
    } catch (error) {
      console.error("Error incrementing spin count:", error);
      return false;
    } finally {
      setIsProcessing(false);
    }
  }, [currentPrizeId, spinsData.maxSpins, fetchSpinsData, isProcessing]);

  const getSpinsData = useMemo(() => spinsData, [spinsData]);

  React.useImperativeHandle(ref, () => ({
    incrementSpinCount,
    getSpinsData
  }));

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'hsla(0,0%,100%,.6)' }}>
        Đã quay <strong style={{ color: 'white' }}>{spinsData.totalSpins}</strong>
        <strong style={{ color: 'white' }}>/</strong>
        <strong style={{ color: 'white' }}>{spinsData.maxSpins}</strong> người trúng giải
      </p>
    </div>
  );
});

export default SumLuotQuay;