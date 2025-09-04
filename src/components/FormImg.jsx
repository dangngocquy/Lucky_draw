import React from "react";
import { Modal, Button } from "antd";
import { PictureOutlined, DeleteOutlined } from "@ant-design/icons";
import "../App.css";

const FormImg = ({ onUpdateImg, onClose, onDelete }) => {
  const handleUploadImage = (e) => {
    onUpdateImg(e);
    onClose();
  };

  const deleteUploadImage = () => {
    onDelete();
    onClose();
  };

  return (
    <Modal
      title="Chọn hình nền"
      visible={true}
      onCancel={onClose}
      footer={null}
    >
      <div className="upload-container form-img">
        <input
          type="file"
          id="upload"
          accept="image/*"
          onChange={handleUploadImage}
          style={{ display: 'none' }}
        />
        <Button type="primary" onClick={() => document.getElementById('upload').click()} icon={<PictureOutlined />}>
          Chọn ảnh
        </Button>
        <Button type="default" onClick={deleteUploadImage} style={{ marginLeft: '10px' }} icon={<DeleteOutlined />} danger>
          Xóa hình nền
        </Button>
      </div>
    </Modal>
  );
};

export default FormImg;