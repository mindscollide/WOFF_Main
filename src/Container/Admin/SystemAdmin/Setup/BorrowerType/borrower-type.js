import React, { useState, useEffect } from "react";
import { Typography, Row, Col } from "antd";
import {
  Button,
  Table,
  GroupedButtons,
  Modal,
  TextField,
  Notification,
} from "../../../../../Components/Elements";
import { useDispatch, useSelector } from "react-redux";
import {
  GetBorrowerType,
  AddBorrowerType,
  EditBorrowerType,
  DeleteBorrowerType,
  HideNotification,
  SearchBorrowerType,
} from "../../../../../store/actions/setup-forms-actions";

import {
  PlusOutlined as AddIcon,
  SearchOutlined as Search,
  EditOutlined as Edit,
  UndoOutlined as Restore,
} from "@ant-design/icons";

const BorrowerType = () => {
  const { Title } = Typography;
  const dispatch = useDispatch();
  const setupForms = useSelector((state) => state.setupForms);
  const [actions, setAction] = useState({
    add: false,
    update: false,
    delete: false,
  });
  // asks "Are you sure you want to update this record?" before saving an edit
  const [confirmUpdate, setConfirmUpdate] = useState(false);
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });
  const [borrowerType, setborrowerType] = useState({
    ID: null,
    // WOFStatus: 4,
    Title: "",
  });
  const add = () => {
    if (borrowerType.Title !== "") {
      showModal();
      setAction({ ...actions, add: true, update: false, delete: false });
    } else {
      setOpen({
        flag: true,
        message: "Please Enter Borrower Type",
      });
    }
  };
  const deleteit = (e, record) => {
    setborrowerType({
      ...borrowerType,
      Title: record.title,
      ID: record.id,
    });
    showModal();
    setAction({ ...actions, delete: true, update: false, add: false });
  };
  const update = (e, record) => {
    setborrowerType({
      ...borrowerType,
      Title: record.title,
      // WOFStatus:record.wofStatus,
      ID: record.id,
    });
    setAction({ ...actions, update: true });
  };

  const [isModalVisible, setIsModalVisible] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setborrowerType({
      Title: "",
      ID: null,
    });
    setAction({ add: false, delete: false, update: false });
  };
  const handleConfirmUpdate = () => {
    setConfirmUpdate(false);
    dispatch(EditBorrowerType(borrowerType, setborrowerType, setAction, actions));
  };
  const updateButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => handleConfirmUpdate(),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => setConfirmUpdate(false),
    },
  };
  const handleDelete = () => {
    dispatch(DeleteBorrowerType(borrowerType, setborrowerType, setIsModalVisible))
    setborrowerType({
      Title: "",
      ID: null,
    });
    
  };
  const handleAdd = () => {
    dispatch(AddBorrowerType(borrowerType, setIsModalVisible))
    setborrowerType({
      Title: "",
      ID: null,
    });
  };
  const columns = [
    {
      title: "Borrower Type",
      dataIndex: "title",
      key: "title",
      align: "center",
      width: "60%",
    },
    {
      title: "Edit",
      dataIndex: "edit",
      key: "edit",
      align: "center",
      width: "20%",
      render: (text, record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e) => update(e, record)}
          className="icon-edit icon-size-one beachGreen"
        />
      ),
    },

    {
      title: "Delete",
      dataIndex: "delete",
      key: "delete",
      align: "center",
      width: "20%",
      render: (text, record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e) => deleteit(e, record)}
          className="icon-trash icon-size-one pdfRed"
        />
      ),
    },
  ];

  // props to pass for grouped button bar
  const buttonProps = {
    primaryButton: {
      text: "Yes",
      icon: <i className="icon-check icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledBeach",
      click: () =>handleDelete()
        
    },
    secondaryButton: {
      text: "Cancle",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };

  const addButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () =>  handleAdd(),
      
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      click: () => handleCancel(),
    },
  };
  const handleChange = (e) => {
    if (e.target.value == "") {
      setAction({ ...actions, update: false });
    }
    setborrowerType({
      ...borrowerType,
      Title: e.target.value,
    });
  };
  useEffect(() => {
    dispatch(GetBorrowerType());
  }, []);
  useEffect(() => {
    if (setupForms.ShowNotification) {
      setOpen({
        flag: true,
        message: setupForms.Message,
      });
      dispatch(HideNotification());
      dispatch(GetBorrowerType());
    }
  }, [setupForms.ShowNotification]);
  return (
    <>
      <Title level={3}>Borrower Type</Title>
      <Row gutter={8}>
        <Col lg={12} md={12} sm={24}>
          <TextField
            fullWidth textLength={100}
            label="Enter Borrower Type"
            size="small"
            required
            value={borrowerType.Title}
            change={handleChange}
          />
        </Col>
        <Col lg={4} md={4} sm={24}>
          <Button
            text="Search"
            icon={<Search />}
            applyClass="btnDarkSolid"
            size="small"
            click={() => dispatch(SearchBorrowerType(borrowerType.Title, () => setOpen({ flag: true, message: "No Matching Records Found" })))}
          />
        </Col>
        <Col lg={4} md={4} sm={24}>
          <Button
            text="Reset"
            icon={<Restore />}
            applyClass="btnSecondarySolidResetFull"
            size="small"
            click={() => {
              setborrowerType({
                ...borrowerType,
                Title: "",
              });
              setAction({
                ...actions,
                add: false,
                update: false,
                delete: false,
              });
              dispatch(GetBorrowerType());
            }}
          />
        </Col>
        <Col lg={4} md={4} sm={24}>
          {actions.update ? (
            <Button
              text="Update"
              icon={<Edit />}
              applyClass="btnDarkSolid"
              size="small"
              click={() => setConfirmUpdate(true)}
            />
          ) : (
            <Button
              text="Add"
              icon={<AddIcon />}
              applyClass="btnDarkSolid"
              size="small"
              click={add}
            />
          )}
        </Col>

        <Col style={{ marginTop: "1%" }} lg={24} md={22} sm={24}>
          <Table
            rows={setupForms.BorrowerTypes}
            columns={columns}
            scroll={{ x: "max-content" }}
          />
        </Col>
      </Row>
      <Modal closeModal={handleCancel} modalState={isModalVisible} width={700}>
        {/* this data will be pass to modal when Add Brower btn will be clicked */}
        {actions.add && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "40px"
              }}>
              <Title level={3} align="center">
                Are you sure you want to add Borrower Type
              </Title>
            </div>
            <GroupedButtons data={addButtonProps} />
          </>
        )}
        {/* this data will be pass to modal when delete icon btn in the table  will be clicked */}
        {actions.delete && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "40px"
              }}>
              <i className="icon-trash icon-size-two"></i>
              <Title level={3} align="center">
                Are you sure you want to delete this?
              </Title>
            </div>
            <GroupedButtons data={buttonProps} />
          </>
        )}
      </Modal>
      <Modal
        closeModal={() => setConfirmUpdate(false)}
        modalState={confirmUpdate}
        width={700}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "40px",
          }}
        >
          <Title level={3} align="center">
            Are you sure you want to update this record?
          </Title>
        </div>
        <GroupedButtons data={updateButtonProps} />
      </Modal>
      <Notification setOpen={setOpen} open={open.flag} message={open.message} />
    </>
  );
};

export default BorrowerType;
