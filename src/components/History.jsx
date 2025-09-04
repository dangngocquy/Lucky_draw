import React, { useState, useEffect, useMemo } from "react";
import { Modal, Table, Tag, Empty, Button, notification, Popconfirm } from "antd";
import "../App.css";

const History = ({ visible, onClose, spinCountRef }) => {
  const [historyData, setHistoryData] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const currentPrizeId = localStorage.getItem('currentPrizeId');

  useEffect(() => {
    // Retrieve history from localStorage when component mounts
    const storedHistory = localStorage.getItem('spinHistory');
    if (storedHistory) {
      setHistoryData(JSON.parse(storedHistory));
    }
  }, [visible]);

  const columns = useMemo(() => [
    {
      title: 'STT',
      dataIndex: 'index',
      key: 'index',
      width: 70,
      render: (_, __, index) => index + 1
    },
    {
      title: 'Giải Thưởng',
      dataIndex: 'prize',
      key: 'prize',
      render: (prize) => {
        const prizeColors = {
          'Giải khuyến khích': 'default',
          'Giải ba': 'orange',
          'Giải nhì': 'blue',
          'Giải nhất': 'green',
          'Giải đặc biệt': 'red'
        };
        return <Tag color={prizeColors[prize] || 'default'}>{prize}</Tag>;
      }
    },
    {
      title: 'Họ tên',
      dataIndex: 'name',
      key: 'name',
      render: (name) => name || <Tag color="red">Trống</Tag>
    },
    {
      title: 'Mã số',
      dataIndex: 'code',
      key: 'code',
      render: (code) => code || <Tag color="red">Trống</Tag>
    },
    {
      title: 'Phòng Ban',
      dataIndex: 'department',
      key: 'department',
      render: (department) => department || <Tag color="red">Trống</Tag>
    },
    {
      title: 'Ngày Quay',
      dataIndex: 'date',
      key: 'date',
      render: (date) => new Date(date).toLocaleString()
    }
  ], []);

  const handleDeleteSelected = async () => {
    try {
      // Lấy thông tin về currentPrizeId và totalSpins từ localStorage
      const STORAGE_KEY = `prize_spins_${currentPrizeId}`;
      const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      let currentSpins = storedData.totalSpins || 0;
  
      // Lọc ra các mục được chọn
      const selectedEntries = historyData.filter(
        (item) => selectedRowKeys.includes(item.id)
      );
  
      // Kiểm tra xem các mục được chọn có liên quan đến currentPrizeId không
      const relevantEntries = selectedEntries.filter(
        (item) => item.prizeId === currentPrizeId
      );
  
      // Giảm totalSpins nếu có mục liên quan
      if (relevantEntries.length > 0) {
        currentSpins = Math.max(0, currentSpins - relevantEntries.length);
        storedData.totalSpins = currentSpins;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(storedData));
      }
  
      // Cập nhật lại lịch sử
      const newHistoryData = historyData.filter(
        (item) => !selectedRowKeys.includes(item.id)
      );
      setHistoryData(newHistoryData);
      localStorage.setItem('spinHistory', JSON.stringify(newHistoryData));
      setSelectedRowKeys([]);
      notification.success({
        message: 'Xóa lịch sử',
        description: 'Đã xóa các mục đã chọn.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    } catch (error) {
      console.error("Error deleting selected entries:", error);
      notification.error({
        message: 'Xóa lịch sử',
        description: 'Lỗi khi xóa các mục đã chọn.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };
  
  const handleClearAll = async () => {
    try {
      // Lấy thông tin về currentPrizeId và totalSpins từ localStorage
      const STORAGE_KEY = `prize_spins_${currentPrizeId}`;
      const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      let currentSpins = storedData.totalSpins || 0;
  
      // Kiểm tra xem có mục nào liên quan đến currentPrizeId không
      const relevantEntries = historyData.filter(
        (item) => item.prizeId === currentPrizeId
      );
  
      // Giảm totalSpins nếu có mục liên quan
      if (relevantEntries.length > 0) {
        currentSpins = Math.max(0, currentSpins - relevantEntries.length);
        storedData.totalSpins = currentSpins;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(storedData));
      }
  
      // Xóa toàn bộ lịch sử
      localStorage.removeItem('spinHistory');
      setHistoryData([]);
      notification.success({
        message: 'Xóa lịch sử',
        description: 'Đã xóa toàn bộ lịch sử.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    } catch (error) {
      console.error("Error clearing history:", error);
      notification.error({
        message: 'Xóa lịch sử',
        description: 'Lỗi khi xóa vui lòng thử lại sau.',
        placement: 'topRight',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys);
    }
  };

  const handleSave = () => {
    onClose();
  };

  return (
    <Modal
      title="Danh sách mã quay thưởng"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="clear" type='default' danger onClick={handleClearAll}>
          Xóa Toàn Bộ
        </Button>,
        <Popconfirm
          key="delete"
          title="Xác nhận xóa?"
          onConfirm={handleDeleteSelected}
          okText="Xóa"
          cancelText="Hủy"
        >
          <Button 
            type="default" 
            disabled={selectedRowKeys.length === 0}
          >
            Xóa Đã Chọn
          </Button>
        </Popconfirm>,
        <Button key="save" type="primary" onClick={handleSave}>
          Đóng
        </Button>
      ]}
      width={800}
    >
      {historyData.length > 0 ? (
        <Table 
          rowSelection={rowSelection}
          dataSource={historyData} 
          columns={columns} 
          rowKey="id"
          pagination={{ 
            pageSize: 5, 
            total: historyData.length,
            showTotal: (total) => `Tổng số: ${total} lượt quay`
          }}
        />
      ) : (
        <Empty description="Chưa có lịch sử quay thưởng" />
      )}
    </Modal>
  );
};

export default History;