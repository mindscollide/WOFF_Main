import React, { useState,useEffect } from "react";
import { Typography, Space, Row, Col } from "antd";
import {
  SelectBox,
  Button,
  Table,
  GroupedButtons,
  Modal,
  TextField,
  Notification
} from "../../../../../Components/Elements";
import { useDispatch, useSelector } from "react-redux";
import {
  GetApprovalFlow,
  AddApprovalFlow,
  UpdateApprovalFlow,
  DeleteApprovalFlow,
  SearchApprovalFlow,
  HideNotification,
  GetApprovalFlowForEdit,
  UpdateApprovalFlowForEdit,
  DeleteApprovalFlowForEdit} from '../../../../../store/actions/setup-forms-actions'

import {
  PlusOutlined as AddIcon,
  SearchOutlined as Search,
  EditOutlined as Edit,
  UndoOutlined as Restore,
} from "@ant-design/icons";

const ApprovalFlow = () => {
  const { Title } = Typography;
  const dispatch = useDispatch();
  const setupForms = useSelector((state) => state.setupForms);
  // database column sizes
  const NAME_MAX = 100;
  const DESCRIPTION_MAX = 300;
  const priorityOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const [open, setOpen] = useState({
    flag: false,
    message: "",
  });
  const [actions, setAction] = useState({
    add: false,
    addRole:false,
    delete: false,
    delete1:false,
    modalDelete: false,
  });
  const [State, setState] = useState({
    Id:'',
    ApprovalFlowName: "",
    ApprovalFlowDescription: "",
  });
  // asks "Are you sure you want to update this record?" before saving an edit
  const [confirmUpdate, setConfirmUpdate] = useState(false);
  // id of the flow waiting for delete confirmation
  const [deleteId, setDeleteId] = useState(null);
  const [approvalFlow, setapprovalFlow] = useState({
    Id:'',
    ApprovalFlowName: "",
    ApprovalFlowDescription: "",
  });
  const [remainingUserList, setremainingUserList] = useState([
    {
      key:null,
      Fullname:null,
      userID: null,
      firstName: null,
      lastName: null,
      userReferenceCode: null,
      ldapAccount: null,
      approvalFlowPriority: null
    }
  ]);
  const [existingUserList, setexistingUserList] = useState([
    {
      key:null,
      Fullname:null,
      userID: null,
      firstName: null,
      lastName: null,
      userReferenceCode: null,
      ldapAccount: null,
      approvalFlowPriority: null
    }
  ]);
  const [updateApprovalFlowForEdit,setupdateApprovalFlowForEdit] = useState({
    ID:null,
    UserID:null,
    ApprovalFlowPriority:null
  })
  const add = () => {
    showModal();
    setAction({ 
      ...actions, 
      add: true,
      addRole:false,
      delete: false,
      modalDelete: false,
      delete1:false });
  };
  // 
  const addRoleHandler = (e,record) => {
    showModal();
    dispatch(GetApprovalFlowForEdit(record.id))
    setAction({ 
      ...actions, 
      addRole: true,
      add: false,
      delete: false,
      modalDelete: false,
      delete1:false});
  };
  const modalDelete = (e,record) => {
    console.log(record)
    showModal();
    // addRole stays true: the Add User modal remains open behind the prompt
    setAction({ ...actions,
      add: false,
      delete: false,
      addRole: true,
      modalDelete: true });
      setupdateApprovalFlowForEdit({
        ...updateApprovalFlowForEdit,
        UserID:record.userID,
      })
  };

  const deleteit = (e,record) => {
    setDeleteId(record.id);
    showModal();
    setAction({ ...actions,
      add: false,
      addRole:false,
      modalDelete: false, 
      delete: false,
      delete1:true });
  };

  const [isModalVisible, setIsModalVisible] = useState(false);

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setAction({
      add: false,
      delete: false,
      addRole: false,
      modalDelete: false,
    });
  };
  // closes only the "delete this user?" prompt; the Add User modal behind it stays open
  const closeDeleteUserPrompt = () =>
    setAction((prev) => ({ ...prev, modalDelete: false }));
  const handleChange = (e) => {
    setState({
      ...State,
    [e.target.name]: e.target.value,
    })
  };
  // both fields filled (not just spaces) -> Add New is enabled
  const canSave =
    State.ApprovalFlowName.trim() !== "" &&
    State.ApprovalFlowDescription.trim() !== "";
  // a flow was picked with the edit icon: the form updates it instead of adding
  const isEditing = State.Id !== "" && State.Id !== null && State.Id !== undefined;
  const clearForm = () =>
    setState({ Id: "", ApprovalFlowName: "", ApprovalFlowDescription: "" });
  const editit = (e, record) =>
    setState({
      Id: record.id,
      ApprovalFlowName: record.approvalFlowName,
      ApprovalFlowDescription: record.approvalFlowDescription,
    });
  const handleAdd = () => {
    dispatch(AddApprovalFlow(State));
    handleCancel();
    clearForm();
  };
  const handleUpdate = () => {
    setConfirmUpdate(false);
    dispatch(UpdateApprovalFlow(State));
    clearForm();
  };
  const updateButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      click: () => handleUpdate(),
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
    dispatch(DeleteApprovalFlow(deleteId));
    handleCancel();
    setDeleteId(null);
    // deleting the flow that was open for editing: leave edit mode
    if (State.Id === deleteId) clearForm();
  };
  const handleUser = (e,value) => {
    let id = e.target.id !== undefined ? e.target.id : null;
    if (id && id.includes("RemainingUser")) {
      setupdateApprovalFlowForEdit({
        ...updateApprovalFlowForEdit,
        UserID:value.Fullname,
      })
    } 
    else if(id && id.includes("Priority")){
      setupdateApprovalFlowForEdit({
        ...updateApprovalFlowForEdit,
        ApprovalFlowPriority:value
      })
    }
  };
  const AddUser = () =>{
    if(updateApprovalFlowForEdit.UserID=="" 
    ||updateApprovalFlowForEdit.UserID==null ){
      setOpen({
        flag: true,
        message: "Please Select User",
      });
    }
    else if(updateApprovalFlowForEdit.ApprovalFlowPriority==""
     ||updateApprovalFlowForEdit.ApprovalFlowPriority==null){
      setOpen({
        flag: true,
        message: "Please Select Priority",
      });
    }
    else{
      let sendingData = {
        ID:Number(updateApprovalFlowForEdit.ID),
        UserID:remainingUserList[remainingUserList.findIndex(x=>x.Fullname===updateApprovalFlowForEdit.UserID)].userID,
        ApprovalFlowPriority:Number(updateApprovalFlowForEdit.ApprovalFlowPriority)
      }
      let index = existingUserList.findIndex(x=>x.approvalFlowPriority===sendingData.ApprovalFlowPriority)
      if(index==-1){
        dispatch(UpdateApprovalFlowForEdit(sendingData))
      }
      else{
        setOpen({
          flag: true,
          message: "User With The Same Priority Already Exist",
        });
      }
     
    }
  }
  const columns = [
    {
      title: "Flow Name",
      dataIndex: "approvalFlowName",
      key: "approvalFlowName",
      align: "center",
      width: "35%",
    },
    {
      title: "Description",
      dataIndex: "approvalFlowDescription",
      key: "approvalFlowDescription",
      align: "center",
      width: "35%",
    },
    {
      title: "Add User",
      dataIndex: "addUser",
      key: "addUser",
      align: "center",
      render: (text,record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e)=>addRoleHandler(e,record)}
          className="icon-list-add icon-size-one beachGreen"
        />
      ),
    },
    {
      title: "Edit",
      dataIndex: "edit",
      key: "edit",
      align: "center",
      render: (text, record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e) => editit(e, record)}
          className="icon-edit icon-size-one beachGreen"
        />
      ),
    },
    {
      title: "Delete",
      dataIndex: "delete",
      key: "delete",
      align: "center",
      render: (text, record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e) => deleteit(e, record)}
          className="icon-trash icon-size-one pdfRed"
        />
      ),
    },
  ];
  //   rows and column for modal starts
  const columnsForModal = [
    {
      title: "User Name",
      dataIndex: "Fullname",
      key: "Fullname",
      align: "center",
    },
    {
      title: "Priority",
      dataIndex: "approvalFlowPriority",
      key: "approvalFlowPriority",
      align: "center",
    },
    {
      title: "Delete",
      dataIndex: "delete",
      key: "delete",
      align: "center",
      render: (text,record) => (
        <div
          style={{ cursor: "pointer" }}
          onClick={(e)=>modalDelete(e,record)}
          className="icon-trash icon-size-one pdfRed"
        />
      ),
    },
  ];

  const ApprovalFlowbuttonProps = {
    primaryButton: {
      text: "Yes",
      icon: <i className="icon-check icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledBeach",
      size: "small",
      disable: false,
      click: () => handleAdd(),
    },
    secondaryButton: {
      text: "Cancle",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      size: "small",
      disable: false,
      click: () => handleCancel(),
    },
  };
  const deleteFlowButtonProps = {
    primaryButton: {
      ...ApprovalFlowbuttonProps.primaryButton,
      click: () => handleDelete(),
    },
    secondaryButton: ApprovalFlowbuttonProps.secondaryButton,
  };
  const addButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      size: "small",
      disable: false,
      click: () => console.log("Add Button Props"),
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      size: "small",
      disable: false,
      click: () => handleCancel(),
    },
  };
  const ApprovalFlowForEditButtonProps = {
    primaryButton: {
      text: "Proceed",
      icon: null,
      endIcon: <i className="icon-proceed icon-size-one"></i>,
      class: "btnBorderStyledBeach",
      size: "small",
      disable: false,
      click: () => {
        setAction({
          ...actions,
          modalDelete: false,
        });
        dispatch(DeleteApprovalFlowForEdit(updateApprovalFlowForEdit))
      },
    },
    secondaryButton: {
      text: "Discard",
      icon: <i className="icon-close icon-size-one"></i>,
      endIcon: "",
      class: "btnBorderStyledRed",
      size: "small",
      disable: false,
      click: () => closeDeleteUserPrompt(),
    },
  };
  useEffect(() => {
    if (setupForms.ShowNotification) {
      setOpen({
        flag: true,
        message: setupForms.Message,
      });
      dispatch(HideNotification());
      dispatch(GetApprovalFlow())
    }
  }, [setupForms.ShowNotification]);
  useEffect(() => {
    // the lists just reloaded (opened, user added or removed): start the user
    // and priority boxes empty again, not just the user one
    setupdateApprovalFlowForEdit({
      ...updateApprovalFlowForEdit,
      ID:setupForms.ApprovalFlowsForEdit.id?setupForms.ApprovalFlowsForEdit.id:null,
      UserID:null,
      ApprovalFlowPriority:null,
    })
    setapprovalFlow({
      ...approvalFlow,
      Id:setupForms.ApprovalFlowsForEdit.id,
      ApprovalFlowName: setupForms.ApprovalFlowsForEdit.approvalFlowName,
      ApprovalFlowDescription: setupForms.ApprovalFlowsForEdit.approvalFlowDescription,
    })
    setremainingUserList(setupForms.RemainingUserList)
    setexistingUserList(setupForms.ExistingUserList)
  }, [setupForms.ApprovalFlowsForEdit,setupForms.RemainingUserList,setupForms.ExistingUserList]);
  useEffect(() => {
    dispatch(GetApprovalFlow())
  }, [])
 
  return (
    <>
      <Title level={3}>Approval Flow</Title>
      <Row gutter={8}>
        <Col lg={4} md={4} sm={24}>
          <TextField
            name={"ApprovalFlowName"}
            fullWidth
            label="Approval Flow Name"
            size="small"
            textLength={NAME_MAX}
            required
            change={handleChange}
            value={State.ApprovalFlowName}
          />
        </Col>
        <Col lg={8} md={8} sm={24}>
          <TextField
            fullWidth
            name={"ApprovalFlowDescription"}
            label="Approval Description"
            size="small"
            textLength={DESCRIPTION_MAX}
            required
            change={handleChange}
            value={State.ApprovalFlowDescription}
          />
        </Col>
        <Col lg={4} md={4} sm={24}>
        <Button
          text="Search"
          icon={<Search />}
          applyClass="btnDarkSolid"
          size="small"
          click={()=>dispatch(SearchApprovalFlow(State.ApprovalFlowName,State.ApprovalFlowDescription, () => setOpen({ flag: true, message: "No Matching Records Found" })))}
        />
        </Col>
        <Col lg={4} md={4} sm={24}>
        <Button
          text="Reset"
          icon={<Restore />}
          applyClass="btnSecondarySolidResetFull"
          size="small"
          click={()=>{
            setState({
              ...State,
              Id:"",
              ApprovalFlowName: "",
              ApprovalFlowDescription: "",
            })
            setAction({ ...actions, add: false , update: false,
              delete: false, });
            dispatch(GetApprovalFlow())
          }}
        />
        </Col>
        <Col lg={4} md={4} sm={24}>
          {isEditing ? (
            <Button
              text="Update"
              icon={<Edit />}
              applyClass="btnDarkSolid"
              size="small"
              disableBtn={!canSave}
              click={() => setConfirmUpdate(true)}
            />
          ) : (
            <Button
              text="Add New"
              icon={<AddIcon />}
              applyClass="btnDarkSolid"
              size="small"
              disableBtn={!canSave}
              click={add}
            />
          )}
        </Col>
        <Col style={{ marginTop: "1%" }} lg={24} md={22} sm={24}>
          <Table rows={setupForms.ApprovalFlows} columns={columns} scroll={{ x: "max-content" }} />
        </Col>
      </Row>
      <Modal
        modalTitle={actions.addRole && <b>Add User</b>}
        closeModal={handleCancel}
        modalState={isModalVisible}
        width={800}
        padding="5"
      >
        {/* this data will be pass to modal when Add Approval btn will be clicked */}
        {actions.add && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "40px"
              }}>
              <Title level={3} align="center">
                Are you sure you want to add Approval Flow
              </Title>
            </div>
            <GroupedButtons data={ApprovalFlowbuttonProps} />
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
              <div className="icon-trash icon-size-two"></div>
              <Title level={3} align="center">
                Are you sure you want to delete this?
              </Title>
            </div>
            <GroupedButtons data={addButtonProps} />
          </>
        )}
        {actions.delete1 && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "40px"
              }}>
              <div className="icon-trash icon-size-two"></div>
              <Title level={3} align="center">
                Are you sure you want to delete this?
              </Title>
            </div>
            <GroupedButtons data={deleteFlowButtonProps} />
          </>
        )}

        {/* this data will be pass to modal when add role icon btn in the table  will be clicked */}
        {actions.addRole && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "10px"
              }}>
              <Row gutter={16} style={{
                width: "calc(100% + 16px)"
              }}>
                <Col md={12} lg={12} sm={24}>
                <b>Approval Flow Name</b>
                  <TextField
                    disable
                    fullWidth
                    size="small"
                    value={approvalFlow.ApprovalFlowName}
                  />
                  <div style={{ marginTop: "10px" }} />
                  <b>Select User<i style={{color:"red"}}>*</i></b>
                  <SelectBox 
                  change={handleUser}
                  option={remainingUserList}
                  value={updateApprovalFlowForEdit.UserID}
                  name="RemainingUser"
                  propertyName={"Fullname"}
                  required
                   />
                  <div style={{ marginTop: "14px" }} />
                  <b>Select Priority<i style={{color:"red"}}>*</i></b>
                  <SelectBox 
                  name="Priority"
                  value={updateApprovalFlowForEdit.ApprovalFlowPriority}
                  change={handleUser}
                  option={priorityOptions} 
                  required/>
                  
                </Col>
                <Col md={12} lg={12} sm={24}>
                  <b>Description</b>
                  <TextField
                    rows={7}
                    multiline
                    disable
                    fullWidth
                    value={approvalFlow.ApprovalFlowDescription}
                  />
                </Col>
                <Col align="center" lg={24} md={24} sm={24} style={{ paddingTop: "20px" }}>
                  <Button
                    text="Add User"
                    applyClass="btnDarkSolidMini"
                    size="small"
                    click={()=>AddUser()}
                  />
                </Col>
                <Col style={{ marginTop: "1%" }} lg={24} md={24} sm={24}>
                  <Table
                    rows={existingUserList}
                    columns={columnsForModal}
                    pagination={false}
                    scroll={{ x: "max-content" }}
                  />
                </Col>
              </Row>
            </div>
            <div style={{ marginTop: "25px" }} />
          </>
        )}
      </Modal>
      {/* a separate modal fo edit user prompt */}
      {actions.modalDelete && (
        <>
          <Modal
            closeModal={closeDeleteUserPrompt}
            modalState={isModalVisible}
            width={700}
          >
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "40px"
                }}>
                <div className="icon-trash icon-size-two"></div>
                <Title level={3} align="center">
                  Are you sure you want to delete this?
                </Title>
              </div>
              <GroupedButtons data={ApprovalFlowForEditButtonProps} />
            </>
          </Modal>
        </>
      )}
      <Modal
        closeModal={() => setConfirmUpdate(false)}
        modalState={confirmUpdate}
        width={700}
      >
        <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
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

export default ApprovalFlow;
