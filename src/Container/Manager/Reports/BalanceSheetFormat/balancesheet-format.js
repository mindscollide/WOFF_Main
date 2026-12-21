import React, { useState, useEffect, useRef } from "react";
import styles from "./style.module.css";
import { Typography, Space, Radio, Row, Col } from "antd";
import {
  SelectBox,
  Button,
  Table,
  StartToEndDate,
  Paper,
  FormattedInputs,
  Notification,
  TextField,
} from "../../../../Components/Elements";
import { useDispatch, useSelector } from "react-redux";
import {
  balanceSheetReport,
  balanceReportExcel,
} from "../../.././../store/actions/reports_actions";
import { GetAdvanceClassification } from "../../../../store/actions/setup-forms-actions";
import {
  DateDisplayFormat,
  DateSendingFormat,
  currentToOneYearBackDate,
  NumberFormater,
} from "../../../../Common/Functions/date-formatter";
import { columns } from "./data";

const BalanceSheetFormat = () => {
  const structure = {
    DateFrom: "",
    DateTO: "",
    AmountFrom: 0,
    AmountTo: 0,
    MiSysCustomerCode: "",
    BorrowserNPLCode: "",
    CNICNumber: "",
    NameOfSponsor: "",
    AdvanceClassificationID: "Select",
    ChargeOfType: 1,
  };
  var [rows, setRows] = useState([]);
  const [submitType, setsubmitType] = useState(1);
  const dispatch = useDispatch();
  const reports = useSelector((state) => state.reports);
  const setupForms = useSelector((state) => state.setupForms);
  const { Title } = Typography;
  const [open, setOpen] = useState({
    open: false,
    message: "",
  });
  // data states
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
    AdvanceClassificationID: "Select",
    ChargeOfType: 1,
    WOFCode: "",
  });

  const fieldsHandler = (e, val) => {
    let id = e.target.id !== undefined ? e.target.id : null;
    let name = e.target.name;
    let value = e.target.value;
    if (id && id.includes("AdvanceClassificationID")) {
      setForm({ ...form, ["AdvanceClassificationID"]: val ? val.title : "Select" });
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
  const ammountFieldHandler = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    // the box stops at 15 digits before the decimal (999,999,999,999,999.99)
    setForm({ ...form, [name]: value === "" ? 0 : NumberFormater(value) });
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
  const CNIChandler = (e) => {
    let name = e.target.name;
    let value = e.target.value;
    var valueCheck = value.replace(/[^\d-]/g, "");
    if (!valueCheck == "") {
      if (valueCheck) {
        setForm({ ...form, [name]: valueCheck });
      } else {
        console.log("Please Enter Valid CNIC");
      }
    } else {
      setForm({ ...form, [name]: "" });
    }
    console.log(form);
  };
  // Reset: clear every filter (dates, amounts, codes, drop-downs, Charge Off)
  // and run the search with no filters, so all records show again
  const resetFilters = () => {
    const cleared = { ...structure, WOFCode: "" };
    setForm(cleared);

    setEnableRadio(true);
    setChargeOffError(false);
    dispatch(balanceSheetReport({ ...cleared, AdvanceClassificationID: 0 }));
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
    // make api call here
    let tempData = { ...form };
    // console.log(tempData);

    if (tempData.AdvanceClassificationID === "Select") {
      tempData.AdvanceClassificationID = 0;
    } else {
      let AdvanceClassificationIDIndex =
        setupForms.ClassificationOfAdvances.findIndex(
          (x) => x.title === tempData.AdvanceClassificationID
        );
      tempData.AdvanceClassificationID =
        setupForms.ClassificationOfAdvances[AdvanceClassificationIDIndex].id;
    }

    // format date as per Api
    // tempData.DateFrom = DateSendingFormat(tempData.DateFrom);
    // tempData.DateTO = DateSendingFormat(tempData.DateTO);
    console.log("submitType", submitType, tempData);
    if (submitType === 1) {
      console.log("Search");
      dispatch(balanceSheetReport(tempData));
    } else if (submitType === 2) {
      console.log("Export");
      dispatch(balanceReportExcel(tempData));
    }
  };
  useEffect(() => {
    setChargeOffError(false);
    if (form.AdvanceClassificationID === "Charged Off") {
      // enabled, and the user must pick New or Old Charge-Off
      setEnableRadio(false);
      setForm({ ...form, ChargeOfType: 0 });
    } else {
      // any other value: disabled and nothing selected
      setEnableRadio(true);
      setForm({ ...form, ChargeOfType: 1 });
    }
  }, [form.AdvanceClassificationID]);

  // add keys in rows and set the rows in state
  // the list as it was when this screen opened
  const initialList = useRef(reports.balanceSheetReport);
  useEffect(() => {
    var addedKey, data;
    if (reports.isRecordFound) {
      data = [...reports.balanceSheetReport];

      addedKey = data.map((item, index) => {
        return { ...item, key: index };
      });
    }
    setRows(addedKey);
    console.log("balcne", addedKey);
    // "No Matching Records Found" only after a search made on this screen that
    // returned no rows (the store still holds the last report's result when
    // you arrive, so opening a report shows nothing). Nothing is shown when
    // rows are found. The list can come back empty, missing or as a non-list
    // on failure, so all of those count as "no rows".
    const result = reports.balanceSheetReport;
    const noRows = !Array.isArray(result) || result.length === 0;
    if (result !== initialList.current && (noRows || !reports.isRecordFound)) {
      setOpen({
        ...open,
        open: true,
        message: "No Matching Records Found",
      });
    }
    // setForm(JSON.parse(JSON.stringify(structure)));
  }, [reports.balanceSheetReport]);
  useEffect(() => {
    // let { toThisDate, fromThisDate } = currentToOneYearBackDate("YYYYMMDD");
    // if(toThisDate!==undefined && fromThisDate!==undefined){
    //   setForm({ ...form, DateTO: toThisDate, DateFrom: fromThisDate });
    //   }
    dispatch(GetAdvanceClassification());
  }, []);
  return (
    <form onSubmit={(e) => handleSubmit(e, submitType)}>
      <>
        <Paper page>
          <Row gutter={8}>
            <Col lg={18} md={18} sm={24}>
              <Title level={3}>Balance Sheet Format</Title>
            </Col>
            <div style={{ marginTop: "8%" }} />
            {/* Row 2 */}
            <Row gutter={8}>
              <Col lg={8} md={8} sm={24}>


                <StartToEndDate
                  label="Date Of WriteOff"
                  change={datehandler}
                  wudth="100%!important"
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
              </Col>
              <Col lg={8} md={8} sm={24}>


                <div style={{
                  display: "flex"
                }}>
                  <FormattedInputs
                    placeholder="From"
                    fullWidth
                    Label="FRA Total From"
                    size="small"
                    numLength={15}
                    name="AmountFrom"
                    value={form.AmountFrom}
                    change={ammountFieldHandler}
                  />
                  <FormattedInputs
                    placeholder="To"
                    fullWidth
                    Label="FRA Total To"
                    size="small"
                    numLength={15}
                    name="AmountTo"
                    value={form.AmountTo}
                    change={ammountFieldHandler}
                  />
                </div>
              </Col>
              <Col lg={8} md={8} sm={24}>


                <TextField
                  // required
                  name="MiSysCustomerCode"
                  value={form.MiSysCustomerCode}
                  change={fieldsHandler}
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
                  textLength={13}
                  name="CNICNumber"
                  value={form.CNICNumber}
                  change={CNIChandler}
                  fullWidth
                  minLength={13}
                  label="CNIC Number"
                  size="small"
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


                <TextField
                  label="WOF Code"
                  name="WOFCode"
                  value={form.WOFCode}
                  change={fieldsHandler}
                  // label={"WOFCode"}
                  size="small"
                  fullWidth />
              </Col>
            </Row>
            {/* Row 03 */}

            <Row gutter={8}>
              <Col lg={6} md={6} sm={24}>


                <SelectBox
                  name="AdvanceClassificationID"
                  value={form.AdvanceClassificationID}
                  change={fieldsHandler}
                  label="Classification of Advance"
                  option={setupForms.ClassificationOfAdvances}
                  propertyName={"title"}
                />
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
              <Col lg={6} md={6} sm={24}>
                <div style={{ marginTop: "9%" }} />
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
              <Col lg={6} md={6} sm={24} align="right">
                <div style={{ marginTop: "9%" }} />
                <Space>
                  <Button
                    type="submit"
                    click={() => setsubmitType(2)}
                    applyClass="transparentBtn"
                    text="Export To Excel"
                    icon={<i className="icon-export-excel icon-size-one"></i>}
                  />
                </Space>
              </Col>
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

export default BalanceSheetFormat;
