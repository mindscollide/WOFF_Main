import React, { useState, useEffect, useRef } from "react";
import styles from "./style.module.css";
import { Typography, Space, Radio, Row, Col } from "antd";
import {
  SelectBox,
  Button,
  Table,
  StartToEndDate,
  Paper,
  TextField,
  FormattedInputs,
  Notification,
} from "../../../../Components/Elements";
import {
  GetAdvanceClassification,
  GetManagementUnit,
  GetWOFReason,
} from "../../../../store/actions/setup-forms-actions";
import { useDispatch, useSelector } from "react-redux";
import {
  completeReport,
  completeReportExcel,
} from "../../.././../store/actions/reports_actions";
import { columns } from "./data";
import {
  DateDisplayFormat,
  DateSendingFormat,
  currentToOneYearBackDate,
  NumberFormater,
} from "../../../../Common/Functions/date-formatter";
const CompleteReports = () => {
  const structure = {
    DateFrom: "",
    DateTO: "",
    AmountFrom: 0,
    AmountTo: 0,
    MiSysCustomerCode: "",
    BorrowserNPLCode: "",
    CNICNumber: "",
    NameOfSponsor: "",
    AdvanceClassificationID: 0,
    ChargeOfType: 1,
    ManagementUnitID: 0,
    WriteOffReason: 0,
  };

  const dispatch = useDispatch();

  const reports = useSelector((state) => state.reports);
  const setupForms = useSelector((state) => state.setupForms);
  const { Title } = Typography;
  const [length, setLength] = useState(13);
  // data states
  var [rows, setRows] = useState([]);
  const [submitType, setsubmitType] = useState(1);
  const [enableRadio, setEnableRadio] = useState(true);
  const [chargeOffError, setChargeOffError] = useState(false);
  const [form, setForm] = useState({
    DateFrom: "",
    DateTO: "",
    AmountFrom: 0,
    AmountTo: 0,
    MiSysCustomerCode: "",
    BorrowserNPLCode: "",
    CNICNumber: "",
    NameOfSponsor: "",
    AdvanceClassificationID: 0,
    ChargeOfType: 1,
    ManagementUnitID: 0,
    WriteOffReason: 0,
    WOFCode: "",
  });
  const [advanceClassificationIDValue, setAdvanceClassificationIDValue] =
    useState("");
  const [managementUnitIDValue, setManagementUnitIDValue] = useState("");
  const [writeOffReasonValue, setWriteOffReasonValue] = useState("");
  const [open, setOpen] = useState({
    open: false,
    message: "",
  });

  const fieldsHandler = (e, val) => {
    let id = e.target.id !== undefined ? e.target.id : null;
    let name = e.target.name;
    let value = e.target.value;
    if (id && id.includes("ManagementUnitID")) {
      setManagementUnitIDValue((val ? val.title : ""));
      let idn = 0;
      setupForms.ManagementUnits.map((data, index) => {
        if (data.title === (val ? val.title : "")) {
          idn = data.id;
        }
      });
      setForm({ ...form, ["ManagementUnitID"]: idn });
    } else if (id && id.includes("AdvanceClassificationID")) {
      console.log(
        "setupForms.ClassificationOfAdvances",
        setupForms.ClassificationOfAdvances
      );
      setAdvanceClassificationIDValue((val ? val.title : ""));
      let idn = 0;
      setupForms.ClassificationOfAdvances.map((data, index) => {
        if (data.title === (val ? val.title : "")) {
          idn = data.id;
        }
      });
      if ((val ? val.title : "") === "Charged Off") {
        // enabled, and the user must pick New or Old Charge-Off
        setEnableRadio(false);
        setChargeOffError(false);
        setForm({ ...form, ["AdvanceClassificationID"]: idn, ChargeOfType: 0 });
      } else {
        // any other value (or cleared): disabled and nothing selected
        setEnableRadio(true);
        setChargeOffError(false);
        setForm({ ...form, ["AdvanceClassificationID"]: idn, ChargeOfType: 1 });
      }
    } else if (id && id.includes("WriteOffReason")) {
      setWriteOffReasonValue((val ? val.title : ""));
      let idn = 0;
      setupForms.WOFReasons.map((data, index) => {
        if (data.title === (val ? val.title : "")) {
          idn = data.id;
        }
      });
      setForm({ ...form, ["WriteOffReason"]: idn });
    } else if (name === "WOFCode") {
      // WOF Code: letters and digits, up to 6
      setForm({ ...form, ["WOFCode"]: value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6) });
    } else if (name === "ChargeOfType") {
      setChargeOffError(false);
      setForm({ ...form, ChargeOfType: value });
    } else if (name === "MiSysCustomerCode") {
      // Bank Customer Code: letters and digits, up to 6
      setForm({ ...form, [name]: value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6) });
    } else if (name === "BorrowserNPLCode") {
      // Borrower NPL Code: letters and digits, up to 7
      setForm({ ...form, [name]: value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 7) });
    } else if (name === "NameOfSponsor") {
      // Name of Borrower: letters (and spaces between words), up to 100
      setForm({ ...form, [name]: value.replace(/[^a-zA-Z ]/g, "").slice(0, 100) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };
  const datehandler = (e, val) => {
    if (
      e.name &&
      e.name === "dater" &&
      e.startDate !== null &&
      e.endDate !== null &&
      e.startDate !== "" &&
      e.endDate !== ""
    ) {
      setForm({
        ...form,
        DateTO: DateSendingFormat(e.startDate),
        DateFrom: DateSendingFormat(e.endDate),
      });
    } else {
      setForm({ ...form, DateTO: "", DateFrom: "" });
    }
  };
  const ammountFieldHandler = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    // the box stops at 15 digits before the decimal (999,999,999,999,999.99)
    setForm({ ...form, [name]: value === "" ? 0 : NumberFormater(value) });
  };
  // function containsSpecialChars(str) {
  //   const specialChars = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;
  //   return specialChars.test(str);
  // }
  const CNIChandler = async (e) => {
    let name = e.target.name;
    let value = e.target.value;
    var valueCheck = value.replace(/[^\d-]/g, "");
    if (!valueCheck == "") {
      const specialChars = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;

      // await containsSpecialChars(valueCheck)
      if (specialChars.test(valueCheck)) {
        await setLength(15);
        setForm({ ...form, [name]: valueCheck });
      } else {
        await setLength(13);
        setForm({ ...form, [name]: valueCheck });
      }
      console.log("valuevalue", valueCheck);
    } else {
      setForm({ ...form, [name]: "" });
    }
    console.log(form);
  };

  // dispatch action here to make api post request
  // Reset: clear every filter (dates, amounts, codes, drop-downs, Charge Off)
  // and run the search with no filters, so all records show again
  const resetFilters = () => {
    const cleared = { ...structure, WOFCode: "" };
    setForm(cleared);
    setLength(13);
    setAdvanceClassificationIDValue("");
    setManagementUnitIDValue("");
    setWriteOffReasonValue("");
    setEnableRadio(true);
    setChargeOffError(false);
    dispatch(completeReport({ ...cleared }));
  };

  const handleSubmit = (e, submitType) => {
    e.preventDefault();
    // Charged Off needs New or Old Charge-Off picked
    if (
      !enableRadio &&
      form.ChargeOfType !== 2 &&
      form.ChargeOfType !== 3
    ) {
      setChargeOffError(true);
      return;
    }
    let FinalSendingObject = { ...form };
    // if (FinalSendingObject.AdvanceClassificationID === "Select") {
    //   FinalSendingObject.AdvanceClassificationID = 0;
    // }
    // if (FinalSendingObject.WriteOffReason === "Select") {
    //   FinalSendingObject.WriteOffReason = 0;
    // }
    // if (FinalSendingObject.ManagementUnitID === "Select") {
    //   FinalSendingObject.ManagementUnitID = 0;
    // } else {
    //   let AdvanceClassificationIDIndex =
    //     setupForms.ClassificationOfAdvances.findIndex(
    //       (x) => x.title === FinalSendingObject.AdvanceClassificationID
    //     );
    //   let WriteOffReasonIndex = setupForms.WOFReasons.findIndex(
    //     (x) => x.title === FinalSendingObject.WriteOffReason
    //   );
    //   let ManagementUnitIDIndex = setupForms.ManagementUnits.findIndex(
    //     (x) => x.title === FinalSendingObject.ManagementUnitID
    //   );
    //   FinalSendingObject.AdvanceClassificationID =
    //     setupForms.ClassificationOfAdvances[AdvanceClassificationIDIndex].id;
    //   FinalSendingObject.WriteOffReason =
    //     setupForms.WOFReasons[WriteOffReasonIndex].id;
    //   FinalSendingObject.ManagementUnitID =
    //     setupForms.ManagementUnits[ManagementUnitIDIndex].id;
    // }
    // FinalSendingObject.DateFrom = DateSendingFormat(FinalSendingObject.DateFrom);
    // FinalSendingObject.DateTO = DateSendingFormat(FinalSendingObject.DateTO);
    console.log(FinalSendingObject);
    if (submitType === 1) {
      console.log("Search", FinalSendingObject);
      dispatch(completeReport(FinalSendingObject));
    } else if (submitType === 2) {
      console.log("Export");
      dispatch(completeReportExcel(FinalSendingObject));
    }
  };

  // useEffect(() => {
  //   if (form.AdvanceClassificationID === "Charged Off") {
  //     setEnableRadio(false);
  //     setForm({ ...form, ChargeOfType: 2 });
  //   } else if (form.AdvanceClassificationID !== "Charged Off") {
  //     setEnableRadio(true);
  //     setForm({ ...form, ChargeOfType: 1 });
  //   }
  // }, [form.AdvanceClassificationID]);

  // the list as it was when this screen opened
  const initialList = useRef(reports.completeReport);
  useEffect(() => {
    var addedKey, data;
    if (reports.isRecordFound && reports.completeReport.length > 0) {
      data = [...reports.completeReport];

      addedKey = data.map((item, index) => {
        return { ...item, key: index };
      });
    }
    setRows(addedKey);
    // "No Matching Records Found" only after a search made on this screen that
    // returned no rows (the store still holds the last report's result when
    // you arrive, so opening a report shows nothing). Nothing is shown when
    // rows are found. The list can come back empty, missing or as a non-list
    // on failure, so all of those count as "no rows".
    const result = reports.completeReport;
    const noRows = !Array.isArray(result) || result.length === 0;
    if (result !== initialList.current && (noRows || !reports.isRecordFound)) {
      setOpen({
        ...open,
        open: true,
        message: "No Matching Records Found",
      });
    }
    // setForm(JSON.parse(JSON.stringify(structure)));
  }, [reports.completeReport]);
  useEffect(() => {
    // let { toThisDate, fromThisDate } = currentToOneYearBackDate("YYYYMMDD");
    // if (toThisDate !== undefined && fromThisDate !== undefined) {
    //   setForm({ ...form, DateTO: toThisDate, DateFrom: fromThisDate });
    // }
    dispatch(GetAdvanceClassification());
    dispatch(GetManagementUnit());
    dispatch(GetWOFReason());
  }, []);
  return (
    <form onSubmit={(e) => handleSubmit(e, submitType)}>
      <>
        <Paper page>
          <Row gutter={8}>
            {/* Row 01 */}
            <Col lg={18} md={18} sm={24}>
              <Title level={3}>Complete Report (Account wise)</Title>
            </Col>
            <div style={{ marginTop: "8%" }} />
            {/* Row 2 */}
            <Row gutter={8}>
              <Col lg={8} md={8} sm={24}>


                <div style={{
                  display: "flex"
                }}>
                  <StartToEndDate
                    label="Date Of WriteOff"
                    change={datehandler}
                    width="100%!important"
                    size="large"
                    startvalue={
                      form.DateFrom !== null && form.DateFrom !== ""
                        ? DateDisplayFormat(form.DateFrom)
                        : ""
                    }
                    endvalue={
                      form.DateTO !== null && form.DateFrom !== ""
                        ? DateDisplayFormat(form.DateTO)
                        : ""
                    }
                    DateRange={true} />
                </div>
              </Col>
              <Col lg={8} md={8} sm={24}>


                <div style={{
                  display: "flex"
                }}>
                  <FormattedInputs
                    placeholder="From"
                    Label="FRA Total From"
                    size="small"
                    numLength={15}
                    fullWidth
                    name="AmountFrom"
                    value={form.AmountFrom}
                    change={ammountFieldHandler}
                  />
                  <FormattedInputs
                    placeholder="To"
                    Label="FRA Total To"
                    numLength={15}
                    fullWidth
                    size="small"
                    name="AmountTo"
                    value={form.AmountTo}
                    change={ammountFieldHandler}
                  />
                </div>
              </Col>
              <Col lg={8} md={8} sm={24}>


                <TextField
                  name="MiSysCustomerCode"
                  value={form.MiSysCustomerCode}
                  change={fieldsHandler}
                  // textLength={6}
                  // helper="Please Enter 6 Digit Code"
                  // error={
                  //   form.MiSysCustomerCode !== ""?
                  //     // ? form.MiSysCustomerCode.length >= 6
                  //     //   ? false
                  //     //   :
                  //       true
                  //     : false
                  // }
                  fullWidth
                  label="Bank Customer Code"
                  size="small"
                />
              </Col>
              <div style={{ marginTop: "8%" }} />
              <Col lg={6} md={6} sm={24}>


                <TextField
                  name="BorrowserNPLCode"
                  value={form.BorrowserNPLCode}
                  change={fieldsHandler}
                  label="Borrower NPL Code"
                  size="small"
                  fullWidth
                />
              </Col>
              <Col lg={6} md={6} sm={24}>


                <TextField
                  name="CNICNumber"
                  value={form.CNICNumber}
                  change={CNIChandler}
                  fullWidth
                  label="CNIC Number"
                  size="small"
                  textLength={length}
                  minLength={length}
                />
              </Col>
              <Col lg={6} md={6} sm={24}>


                <TextField
                  name="NameOfSponsor"
                  value={form.NameOfSponsor}
                  change={fieldsHandler}
                  fullWidth
                  label="Name of Borrower"
                  size="small"
                />
              </Col>
              <Col lg={6} md={6} sm={24}>


                <SelectBox
                  name="AdvanceClassificationID"
                  value={advanceClassificationIDValue}
                  change={fieldsHandler}
                  label="Classification of Advance"
                  propertyName={"title"}
                  option={setupForms.ClassificationOfAdvances}
                />
              </Col>
            </Row>
            {/* Row 03 */}
            <Row gutter={8}>
              <Col lg={6} md={6} sm={24}>


                <SelectBox
                  option={setupForms.ManagementUnits}
                  name="ManagementUnitID"
                  value={managementUnitIDValue}
                  change={fieldsHandler}
                  label="Business Segment"
                  propertyName={"title"}
                />
              </Col>
              <Col lg={6} md={6} sm={24}>


                <SelectBox
                  propertyName={"title"}
                  option={setupForms.WOFReasons}
                  name="WriteOffReason"
                  value={writeOffReasonValue}
                  change={fieldsHandler}
                  label="Reason of Write Off"
                />
              </Col>
              <Col lg={6} md={6} sm={24}>


                <TextField
                  label="WOF Code"
                  name="WOFCode"
                  value={form.WOFCode}
                  change={fieldsHandler}
                  // label={"WOFCode"}
                  size="small"
                  fullWidth />
              </Col>
              <Col lg={6} md={6} sm={24} align="left">
                <label>
                  <b>
                    Charge Off
                    {!enableRadio ? <span style={{ color: "red" }}> *</span> : null}
                  </b>
                </label>
                <br />
                <Radio.Group
                  onChange={fieldsHandler}
                  name="ChargeOfType"
                  value={form.ChargeOfType}
                  style={{ marginTop: "2%" }}
                >
                  <Radio disabled={enableRadio} value={2}>
                    New Charge-Off
                  </Radio>
                  <Radio disabled={enableRadio} value={3}>
                    Old Charge-Off
                  </Radio>
                </Radio.Group>
                {chargeOffError ? (
                  <div style={{ color: "#FC4343", fontSize: "0.75rem" }}>
                    Please select New Charge-Off or Old Charge-Off
                  </div>
                ) : null}
              </Col>
              {/* <Grid item lg={5} md={5} sm={12}></Grid> */}
              <Col lg={4} md={4} sm={24}>
                <Space>
                  <Button
                    applyClass="btnMiniPrimary"
                    text="Search"
                    icon={<i className="icon-search icon-size-one"></i>}
                    click={() => setsubmitType(1)}
                    type="submit"
                  />
                  <Button
                    applyClass="btnSecondarySolidResetFull"
                    text="Reset"
                    icon={<i className="icon-reset icon-size-one"></i>}
                    click={resetFilters}
                    type="button"
                  />
                </Space>
              </Col>
              <Col lg={20} md={20} sm={24} align="right">
                <Space>
                  <Button
                    type="submit"
                    click={() => setsubmitType(2)}
                    applyClass="transparentBtn"
                    text="Export To Excel"
                    icon={<i className="icon-export-excel icon-size-one"></i>}
                  />
                </Space>
                <br />
                <br />
              </Col>
            </Row>
          </Row>
          <Row gutter={8}>
            <Col style={{ marginTop: "2%" }} lg={24} md={24} sm={24}>
              <Table
                rows={rows}
                columns={columns}
                scroll={{ x: "max-content" }}
              />
            </Col>
          </Row>
        </Paper>
        <Notification
          setOpen={setOpen}
          open={open.open}
          message={open.message}
        />
      </>
    </form>
  );
};

export default CompleteReports;
