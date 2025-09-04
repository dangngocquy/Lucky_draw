import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Upload, Table, Button, Input, Form, Radio, notification, Empty, InputNumber } from 'antd';
import { UploadOutlined, EditOutlined, DeleteOutlined, PlusCircleFilled, UserAddOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getFirestore
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import reward from '../assets/award.png';
import { app, imageDb } from '../config';

const ListUser = ({ visible, onClose, onUserListUpdate, onAutoStopConfigUpdate }) => {
  const [excelData, setExcelData] = useState([]);
  const [selectedOption, setSelectedOption] = useState("default");
  const [autoStopConfig, setAutoStopConfig] = useState(() => {
    return localStorage.getItem("autoStopConfig") || "off";
  });

  useEffect(() => {
    const storedData = localStorage.getItem("excelUserList");
    if (storedData) {
      setExcelData(JSON.parse(storedData));
    }
  }, []);
  
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const [imageUploadLoading, setImageUploadLoading] = useState(false);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserForm] = Form.useForm();
  const [showSecretModal, setShowSecretModal] = useState(false);
  const [secretPassword, setSecretPassword] = useState('');
  const [showTileColumn, setShowTileColumn] = useState(false);
  // Prize management states
  const [prizes, setPrizes] = useState([]);
  const [newPrize, setNewPrize] = useState({
    tenGiaiThuong: '',
    soLuotQuay: '',
    soGiaiThuong: '',
    HinhGiaiThuong: '',
    SPtrung: '',
  });
  const [editingPrize, setEditingPrize] = useState(null);
  

  const handleSecretSubmit = () => {
    if (secretPassword === 'Niso@123') {
      setShowTileColumn(!showTileColumn);
      setShowSecretModal(false);

      notification.success({
        message: 'Thành công',
        description: showTileColumn ? 'Đã khóa cột tỉ lệ quay' : 'Đã mở khóa cột tỉ lệ quay',
        showProgress: true,
        pauseOnHover: true,
      });
    } else {
      notification.error({
        message: 'Lỗi',
        description: 'Mật khẩu không đúng',
        showProgress: true,
        pauseOnHover: true,
      });
    }
    setSecretPassword('');
  };


  const handleAddUser = () => {
    newUserForm.validateFields().then(values => {
      const newUser = {
        key: excelData.length,
        hoTen: values.hoTen,
        maSo: values.maSo,
        phongBan: values.phongBan,
        tile: values.tile || 1
      };

      const updatedData = [...excelData, newUser];
      setExcelData(updatedData);
      localStorage.setItem("excelUserList", JSON.stringify(updatedData));

      // Update parent component with new list of user IDs
      const userIds = updatedData.map(item => item.maSo);
      onUserListUpdate(userIds);

      newUserForm.resetFields();
      setShowAddUserForm(false);

      notification.success({
        message: 'Thêm thành công',
        description: 'Đã thêm người dùng mới',
        showProgress: true,
        pauseOnHover: true,
      });
    });
  };


  // Firebase Firestore
  const db = getFirestore(app);

  // Function to handle image upload
  const handleImageUpload = async (file) => {
    if (!file) return null;

    try {
      setImageUploadLoading(true);

      // Create a unique filename using timestamp
      const timestamp = new Date().getTime();
      const fileName = `LUCKYDRAW/${timestamp}_${file.name}`;

      // Create storage reference
      const storageRef = ref(imageDb, fileName);

      // Upload file
      await uploadBytes(storageRef, file);

      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);

      notification.success({
        message: 'Tải lên thành công',
        description: 'Đã tải lên hình ảnh giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });

      return downloadURL;
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể tải lên hình ảnh',
        showProgress: true,
        pauseOnHover: true,
      });
      return null;
    } finally {
      setImageUploadLoading(false);
    }
  };

  // Function to delete image from storage
  const deleteImage = async (imageUrl) => {
    if (!imageUrl) return;

    try {
      const imageRef = ref(imageDb, imageUrl);
      await deleteObject(imageRef);
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

  

  // Fetch prizes
  const fetchPrizes = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'Listgiaithuong'));
      const fetchedPrizes = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPrizes(fetchedPrizes);
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể tải danh sách giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  }, [db]);

  useEffect(() => {
    fetchPrizes();
  }, [fetchPrizes]);
 
  useEffect(() => {
    const storedData = localStorage.getItem("excelUserList");
    const storedAutoStopConfig = localStorage.getItem("autoStopConfig");

    if (storedData) {
      setExcelData(JSON.parse(storedData));
    }

    if (storedAutoStopConfig) {
      setAutoStopConfig(storedAutoStopConfig);
      onAutoStopConfigUpdate(storedAutoStopConfig);
    }

  }, [onAutoStopConfigUpdate]);


  // Prize management handlers
  const handleAddPrize = async () => {
    if (!newPrize.tenGiaiThuong || !newPrize.soLuotQuay) {
      notification.error({
        message: 'Lỗi',
        description: 'Vui lòng nhập đầy đủ thông tin giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
      return;
    }

    try {
      let imageUrl = null;
      if (newPrize.HinhGiaiThuong instanceof File) {
        imageUrl = await handleImageUpload(newPrize.HinhGiaiThuong);
      }

      await addDoc(collection(db, 'Listgiaithuong'), {
        tenGiaiThuong: newPrize.tenGiaiThuong,
        soLuotQuay: parseInt(newPrize.soLuotQuay),
        soGiaiThuong: parseInt(newPrize.soGiaiThuong),
        HinhGiaiThuong: imageUrl,
        SPtrung: newPrize.SPtrung || '', // Store as string, default to empty string
      });

      notification.success({
        message: 'Thành công',
        description: 'Đã thêm giải thưởng mới',
        showProgress: true,
        pauseOnHover: true,
      });

      setNewPrize({ tenGiaiThuong: '', soLuotQuay: '', soGiaiThuong: '', HinhGiaiThuong: '', SPtrung: '' });
      fetchPrizes();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể thêm giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };

  const handleUpdatePrize = async () => {
    if (!editingPrize || !editingPrize.tenGiaiThuong || !editingPrize.soLuotQuay) {
      notification.error({
        message: 'Lỗi',
        description: 'Vui lòng nhập đầy đủ thông tin giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
      return;
    }

    try {
      let imageUrl = editingPrize.HinhGiaiThuong;

      if (editingPrize.HinhGiaiThuong instanceof File) {
        if (editingPrize.oldImageUrl) {
          await deleteImage(editingPrize.oldImageUrl);
        }
        imageUrl = await handleImageUpload(editingPrize.HinhGiaiThuong);
      }

      const prizeRef = doc(db, 'Listgiaithuong', editingPrize.id);
      await updateDoc(prizeRef, {
        tenGiaiThuong: editingPrize.tenGiaiThuong,
        soLuotQuay: parseInt(editingPrize.soLuotQuay),
        soGiaiThuong: parseInt(editingPrize.soGiaiThuong),
        HinhGiaiThuong: imageUrl,
        SPtrung: editingPrize.SPtrung || '',
      });

      notification.success({
        message: 'Thành công',
        description: 'Đã cập nhật giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });

      setEditingPrize(null);
      fetchPrizes();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể cập nhật giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };

  const handleDeletePrize = async (prizeId) => {
    try {
      const prizeToDelete = prizes.find(prize => prize.id === prizeId);

      if (prizeToDelete?.HinhGiaiThuong) {
        await deleteImage(prizeToDelete.HinhGiaiThuong);
      }

      await deleteDoc(doc(db, 'Listgiaithuong', prizeId));

      notification.success({
        message: 'Thành công',
        description: 'Đã xóa giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });

      fetchPrizes();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể xóa giải thưởng',
        showProgress: true,
        pauseOnHover: true,
      });
    }
  };

  // Excel data handlers
  const handleFileUpload = (info) => {
    const { fileList } = info;
    if (fileList.length > 0) {
      const file = fileList[0].originFileObj;
      const reader = new FileReader();

      reader.onload = (e) => {
        const workbook = XLSX.read(e.target.result, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const formattedData = data.slice(1)
          .map((row, index) => ({
            key: index,
            hoTen: row[0],
            maSo: row[1] ? String(row[1]).trim() : '',
            phongBan: row[2],
            tile: row[3] || 1
          }))
          .filter(item => item.maSo);

        setExcelData(formattedData);
        localStorage.setItem("excelUserList", JSON.stringify(formattedData));
        
        // Update parent component with new list of user IDs
        const userIds = formattedData.map(item => item.maSo);
        onUserListUpdate(userIds);

        notification.success({
          message: 'Tải lên thành công',
          description: `Đã tải lên ${formattedData.length} bản ghi`,
          showProgress: true,
          pauseOnHover: true,
        });
      };

      reader.readAsBinaryString(file);
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
  };

  const handleSaveEdit = () => {
    form.validateFields().then(values => {
      const newData = excelData.map(item =>
        item.key === editingRecord.key ? { ...item, ...values } : item
      );

      setExcelData(newData);
      localStorage.setItem("excelUserList", JSON.stringify(newData));

      // Update parent component with new list of user IDs
      const userIds = newData.map(item => item.maSo);
      onUserListUpdate(userIds);

      setEditingRecord(null);

      notification.success({
        message: 'Cập nhật thành công',
        description: 'Đã cập nhật thông tin bản ghi',
        showProgress: true,
        pauseOnHover: true,
      });
    });
  };

  const handleDelete = (record) => {
    const newData = excelData.filter(item => item.key !== record.key);
    setExcelData(newData);
    localStorage.setItem("excelUserList", JSON.stringify(newData));

    const userIds = newData.map(item => item.maSo);
    onUserListUpdate(userIds);

    notification.success({
      message: 'Xóa thành công',
      description: 'Đã xóa bản ghi',
      showProgress: true,
      pauseOnHover: true,
    });
  };


  const handleClearAll = () => {
    setExcelData([]);
    localStorage.removeItem("excelUserList");
    onUserListUpdate([]);

    notification.success({
      message: 'Xóa thành công',
      description: 'Đã xóa toàn bộ dữ liệu',
      showProgress: true,
      pauseOnHover: true,
    });
  };
  const imageUploadProps = {
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        notification.error({
          message: 'Lỗi',
          description: 'Chỉ chấp nhận file hình ảnh!',
        });
        return false;
      }

      if (editingPrize) {
        setEditingPrize({
          ...editingPrize,
          oldImageUrl: editingPrize.HinhGiaiThuong,
          HinhGiaiThuong: file
        });
      } else {
        setNewPrize({
          ...newPrize,
          HinhGiaiThuong: file
        });
      }
      return false;
    }
  };

  
  const handleAutoStopChange = (e) => {
    const newValue = e.target.value;
    setAutoStopConfig(newValue);
    localStorage.setItem("autoStopConfig", newValue);
    onAutoStopConfigUpdate(newValue);
  };

  const excelColumns = [
    {
      title: 'Họ tên',
      dataIndex: 'hoTen',
      key: 'hoTen',
      render: (text, record) =>
        editingRecord?.key === record.key ? (
          <Form.Item
            name="hoTen"
            rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
          >
            <Input />
          </Form.Item>
        ) : text
    },
    {
      title: 'Mã số',
      dataIndex: 'maSo',
      key: 'maSo',
      render: (text, record) =>
        editingRecord?.key === record.key ? (
          <Form.Item
            name="maSo"
            rules={[{ required: true, message: 'Vui lòng nhập mã số' }]}
          >
            <Input />
          </Form.Item>
        ) : text
    },
    {
      title: 'Phòng ban',
      dataIndex: 'phongBan',
      key: 'phongBan',
      render: (text, record) =>
        editingRecord?.key === record.key ? (
          <Form.Item
            name="phongBan"
            rules={[{ required: true, message: 'Vui lòng nhập phòng ban' }]}
          >
            <Input />
          </Form.Item>
        ) : text
    },
    ...(showTileColumn ? [{
      title: 'Tỉ lệ quay (%)',
      dataIndex: 'tile',
      key: 'tile',
      render: (text, record) =>
        editingRecord?.key === record.key ? (
          <Form.Item
            name="tile"
            initialValue={1}
          >
            <InputNumber min={1} max={100} />
          </Form.Item>
        ) : text
    }] : []),
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        editingRecord?.key === record.key ? (
          <Button type="primary" onClick={handleSaveEdit}>
            Lưu
          </Button>
        ) : (
          <>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </>
        )
      )
    }
  ];

  const renderModalContent = () => {
    switch (selectedOption) {
      case "default":
        return (
          <>
            <Form form={form}>
              {excelData.length > 0 ? (
                <div>
                  <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
                    <Upload
                      accept=".xlsx, .xls"
                      beforeUpload={() => false}
                      onChange={handleFileUpload}
                      maxCount={1}
                    >
                      <Button icon={<UploadOutlined />}>Tải lên file Excel</Button>
                    </Upload>
                    <Button
                      icon={<UserAddOutlined />}
                      onClick={() => setShowAddUserForm(true)}
                    >
                      Thêm thủ công
                    </Button>
                    <Button
                      onClick={() => setShowSecretModal(true)}
                      type='link'
                    >
                    </Button>
                  </div>
                  <Table
                    columns={excelColumns}
                    dataSource={excelData}
                    pagination={{ pageSize: 5 }}
                  />
                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between' }}>
                    <div>Số lượng: {excelData.length}</div>
                    <Button danger onClick={handleClearAll}>
                      Xóa tất cả dữ liệu
                    </Button>
                  </div>
                </div>
              ) : (
                <Empty
                  description="Chưa có dữ liệu"
                  style={{ marginTop: '16px' }}
                >
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Upload
                      accept=".xlsx, .xls"
                      beforeUpload={() => false}
                      onChange={handleFileUpload}
                      maxCount={1}
                    >
                      <Button icon={<UploadOutlined />}>Tải lên file Excel</Button>
                    </Upload>
                    <Button
                      icon={<UserAddOutlined />}
                      onClick={() => setShowAddUserForm(true)}
                    >
                      Thêm thủ công
                    </Button>
                    <Button
                      onClick={() => setShowSecretModal(true)}
                    >
                    </Button>
                  </div>
                </Empty>
              )}
            </Form>

            {/* Secret Modal */}
            <Modal
              title="Nhập mật khẩu"
              open={showSecretModal}
              onOk={handleSecretSubmit}
              onCancel={() => {
                setShowSecretModal(false);
                setSecretPassword('');
              }}
              okText="Xác nhận"
              cancelText="Hủy"
            >
              <Input.Password
                placeholder="Nhập mật khẩu"
                value={secretPassword}
                onChange={(e) => setSecretPassword(e.target.value)}
              />
            </Modal>

            {/* Add User Modal */}
            <Modal
              title="Thêm thủ công"
              open={showAddUserForm}
              onOk={handleAddUser}
              onCancel={() => {
                setShowAddUserForm(false);
                newUserForm.resetFields();
              }}
              okText="Thêm"
              cancelText="Hủy"
            >
              <Form
                form={newUserForm}
                layout="vertical"
              >
                <Form.Item
                  name="hoTen"
                  label="Họ tên"
                  rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="maSo"
                  label="Mã số"
                  rules={[{ required: true, message: 'Vui lòng nhập mã số' }]}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="phongBan"
                  label="Phòng ban"
                  rules={[{ required: true, message: 'Vui lòng nhập phòng ban' }]}
                >
                  <Input />
                </Form.Item>
                {showTileColumn && (
                  <Form.Item
                    name="tile"
                    label="Tỉ lệ quay (%)"
                    initialValue={1}
                    rules={[
                      { type: 'number', max: 100, message: 'Tỉ lệ quay không được vượt quá 100%' }
                    ]}
                  >
                    <InputNumber min={1} max={100} />
                  </Form.Item>
                )}
              </Form>
            </Modal>
          </>
        );

      case "config":
        return (
          <div>
            <h3 style={{ marginTop: 0 }}>Quay tự động</h3>
            <Radio.Group
  value={autoStopConfig}
  onChange={handleAutoStopChange}
>
              <Radio value="on">Bật</Radio>
              <Radio value="off">Tắt</Radio>
            </Radio.Group>
            {autoStopConfig === "on" && (
              <div style={{ marginTop: '10px', color: '#666' }}>
                Khi bật, sau 5 giây sẽ tự động dừng quay
              </div>
            )}

            <div style={{ marginTop: '20px' }}>
              <h3>Quản Lý Giải Thưởng</h3>
              <Table
                columns={[
                  {
                    title: 'Số giải thưởng',
                    dataIndex: 'soGiaiThuong',
                    key: 'soGiaiThuong',
                    render: (soGiaiThuong) => soGiaiThuong ? (
                      <div className="rank__niso">
                        <img src={reward} alt="coin" width={45} height={50}></img>
                        <p style={{ color: 'rgb(213, 110, 31)', fontSize: '0.8rem', fontWeight: 700, position: 'absolute' }}>{soGiaiThuong}</p>
                      </div>
                    ) : <div className="rank__niso">
                      <img src={reward} alt="coin" width={45} height={50}></img>
                    </div>
                  },
                  {
                    title: 'Tên Giải Thưởng',
                    dataIndex: 'tenGiaiThuong',
                    key: 'tenGiaiThuong',
                  },
                  {
                    title: 'Số Lượt Quay',
                    dataIndex: 'soLuotQuay',
                    key: 'soLuotQuay',
                  },
                  {
                    title: 'Hình Ảnh',
                    dataIndex: 'HinhGiaiThuong',
                    key: 'HinhGiaiThuong',
                    render: (imageUrl) => imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Giải thưởng"
                        style={{ width: 50, height: 50, objectFit: 'cover' }}
                      />
                    ) : 'Không có hình'
                  },
                  {
                    title: 'Sản phẩm trúng giải',
                    dataIndex: 'SPtrung',
                    key: 'SPtrung',
                  },
                  {
                    title: 'Thao Tác',
                    key: 'actions',
                    render: (_, record) => (
                      <div>
                        <Button
                          size="small"
                          onClick={() => setEditingPrize(record)}
                        >
                          Sửa
                        </Button>
                        <Button
                          size="small"
                          danger
                          onClick={() => handleDeletePrize(record.id)}
                          style={{ marginLeft: '10px' }}
                        >
                          Xóa
                        </Button>
                      </div>
                    ),
                  },
                ]}
                dataSource={prizes}
                pagination={false}
              />

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.25rem',
                marginTop: '20px',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p>Số giải thưởng</p>
                  <Input
                    placeholder="Nhập số giải thưởng"
                    value={editingPrize ? editingPrize.soGiaiThuong : newPrize.soGiaiThuong}
                    onChange={(e) => editingPrize
                      ? setEditingPrize({ ...editingPrize, soGiaiThuong: e.target.value })
                      : setNewPrize({ ...newPrize, soGiaiThuong: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p>Tên giải thưởng</p>
                  <Input
                    placeholder="Nhập tên giải thưởng"
                    value={editingPrize ? editingPrize.tenGiaiThuong : newPrize.tenGiaiThuong}
                    onChange={(e) => editingPrize
                      ? setEditingPrize({ ...editingPrize, tenGiaiThuong: e.target.value })
                      : setNewPrize({ ...newPrize, tenGiaiThuong: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p>Số lượt quay</p>
                  <Input
                    placeholder="Nhập số lượt quay"
                    value={editingPrize ? editingPrize.soLuotQuay : newPrize.soLuotQuay}
                    onChange={(e) => editingPrize
                      ? setEditingPrize({ ...editingPrize, soLuotQuay: e.target.value })
                      : setNewPrize({ ...newPrize, soLuotQuay: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p>Sản phẩm trúng giải</p>
                  <Input
                    placeholder="Nhập tên sản phẩm trúng giải"
                    value={editingPrize ? editingPrize.SPtrung : newPrize.SPtrung}
                    onChange={(e) => editingPrize
                      ? setEditingPrize({ ...editingPrize, SPtrung: e.target.value })
                      : setNewPrize({ ...newPrize, SPtrung: e.target.value })
                    }
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <p style={{ marginTop: 0 }}>Hình ảnh giải thưởng (nếu có)</p>
                  <Upload {...imageUploadProps}>
                    <Button icon={<UploadOutlined />} loading={imageUploadLoading}>
                      Tải lên hình ảnh
                    </Button>
                  </Upload>
                  {(editingPrize?.HinhGiaiThuong || newPrize.HinhGiaiThuong) && (
                    <div style={{ marginTop: 8 }}>
                      {editingPrize?.HinhGiaiThuong instanceof File || newPrize.HinhGiaiThuong instanceof File ? (
                        <span>Đã chọn hình mới</span>
                      ) : (
                        <img
                          src={editingPrize?.HinhGiaiThuong || newPrize.HinhGiaiThuong}
                          alt="Preview"
                          style={{ width: 100, height: 100, objectFit: 'cover' }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ marginTop: '.75rem', display: 'flex', justifyContent: 'flex-start' }}>
                {editingPrize ? (
                  <>
                    <Button
                      type="primary"
                      onClick={handleUpdatePrize}
                      style={{ marginRight: '10px' }}
                    >
                      Cập Nhật
                    </Button>
                    <Button onClick={() => setEditingPrize(null)}>
                      Hủy
                    </Button>
                  </>
                ) : (
                  <Button
                    type="primary"
                    onClick={handleAddPrize}
                    icon={<PlusCircleFilled />}
                  >
                    Thêm giải thưởng
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Modal
      title="Danh sách mã quay thưởng"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="submit" type="primary" onClick={onClose}>
          Đóng
        </Button>,
      ]}
      width={1000}
    >
      <Radio.Group
        style={{ marginBottom: '.75rem', marginTop: '.75rem' }}
        value={selectedOption}
        onChange={(e) => setSelectedOption(e.target.value)}
      >
        <Radio value="default">Tải lên danh sách</Radio>
        <Radio value="config">Cấu hình</Radio>
      </Radio.Group>

      {renderModalContent()}
    </Modal>
  );
};

export default ListUser;