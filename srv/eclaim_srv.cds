using {ECLAIM} from '../db/eclaim';
using {ECLAIM_VIEW_SRV} from './eclaim_view_srv';

@path: 'EmployeeSrv'
service eclaim_srv @(requires: 'authenticated-user') {
    type Response {
        message : String;
    };

    @odata.singleton
    entity FeatureControl {
        operationHidden  : Boolean;
        operationEnabled : Boolean;
    };

    @odata.singleton
    entity CCCFeatureControl {
        operationHidden  : Boolean;
        operationEnabled : Boolean;
    };

    @odata.singleton
    entity BudgetControl {
        operationHidden  : Boolean;
        operationEnabled : Boolean;
    }

    type budgetdata {
        YEAR            : String(4);
        INTERNAL_ORDER  : String;
        FUND_CENTER     : String;
        MATERIAL_GROUP  : String;
        COMMITMENT_ITEM : String;
        CLAIM_TYPE_ITEM : String;
        AMOUNT          : Decimal;
        INDICATOR       : String; //CLM and REQ
        ACTION          : String; //SUBMIT, REJECT, APPROVE
    }

    type BudgetResult {
        YEAR               : String;
        INTERNAL_ORDER     : String;
        FUND_CENTER        : String;
        MATERIAL_GROUP     : String;
        COMMITMENT_ITEM    : String;
        AMOUNT             : Decimal(15, 2);
        CLAIM_TYPE_ITEM    : String;
        PREV_CONSUMED      : Decimal(15, 2);
        NEW_CONSUMED       : Decimal(15, 2);
        PREV_ACTUAL        : Decimal(15, 2);
        NEW_ACTUAL         : Decimal(15, 2);
        PREV_COMMITMENT    : Decimal(15, 2);
        NEW_COMMITMENT     : Decimal(15, 2);
        PREV_BUDGETBALANCE : Decimal(15, 2);
        NEW_BUDGETBALANCE  : Decimal(15, 2);
        STATUS             : String;
    }

    type paymentdata {
        ID           : String;
        PAYMENT_DATE : Date;
        STATUS_ID    : String;
    }

    action   batchCreateEmployee(employees: many ZEMP_MASTER)                                            returns Response;

    action   batchCreateDependent(dependents: many ZEMP_DEPENDENT)                                       returns Response;

    action   batchCreateCostCenter(costcenters: many ZCOST_CENTER)                                       returns Response;

    action   batchUpsertCompanyInfo(entityName: String, data: LargeString)                               returns Response;

    action   budgetchecking(budget: many budgetdata)                                                     returns many BudgetResult;

    action   batchUpdatePaymentStatus(aPayment: many paymentdata)                                        returns Response;


    entity ZREQUEST_TYPE                 as projection on ECLAIM.ZREQUEST_TYPE;

    entity ZCLAIM_ITEM                   as
        projection on ECLAIM.ZCLAIM_ITEM {
            @Core.Computed CLAIM_SUB_ID,
            *
        };

    @cds.redirection.target
    entity ZREQUEST_HEADER               as
        projection on ECLAIM.ZREQUEST_HEADER {
            @Core.Computed REQUEST_ID,
            *
        };

    entity ZEMP_MASTER                   as projection on ECLAIM.ZEMP_MASTER;


    entity ZCLAIM_TYPE                   as
        projection on ECLAIM.ZCLAIM_TYPE {
            key CLAIM_TYPE_ID,
                CLAIM_TYPE_DESC,
                GL_ACCOUNT,
                IND_OR_GROUP,
                REQUEST_TYPE,
                PROJECT_CLAIM,
                createdAt,
                createdBy,
                modifiedAt,
                modifiedBy,
                END_DATE,
                START_DATE,
                STATUS,
                COST_CENTER,
                ZCOST_CENTER.COST_CENTER_DESC as COST_CENTER_DESC,
                ZCLAIM_TYPE.ZCLAIM_TYPE_ITEM  as Items
        };

    entity ZREQUEST_ITEM                 as
        projection on ECLAIM.ZREQUEST_ITEM {
            @Core.Computed REQUEST_SUB_ID,
            *
        };

    entity ZREQ_ITEM_PART                as projection on ECLAIM.ZREQ_ITEM_PART;

    @cds.redirection.target
    entity ZCLAIM_HEADER                 as
        projection on ECLAIM.ZCLAIM_HEADER {
            @Core.Computed CLAIM_ID,
            *
        };

    entity ZNUM_RANGE                    as projection on ECLAIM.ZNUM_RANGE;

    entity ZRISK                         as projection on ECLAIM.ZRISK;

    entity ZCLAIM_TYPE_ITEM              as projection on ECLAIM.ZCLAIM_TYPE_ITEM;

    entity ZCLAIM_CATEGORY               as projection on ECLAIM.ZCLAIM_CATEGORY;

    entity ZSTATUS                       as projection on ECLAIM.ZSTATUS;

    entity ZLODGING_CAT                  as projection on ECLAIM.ZLODGING_CAT;

    entity ZROOM_TYPE                    as projection on ECLAIM.ZROOM_TYPE;

    entity ZFLIGHT_CLASS                 as projection on ECLAIM.ZFLIGHT_CLASS;

    entity ZCOUNTRY                      as projection on ECLAIM.ZCOUNTRY;

    entity ZAREA                         as projection on ECLAIM.ZAREA;

    entity ZMARITAL_STAT                 as projection on ECLAIM.ZMARITAL_STAT;

    entity ZVEHICLE_TYPE                 as projection on ECLAIM.ZVEHICLE_TYPE;

    entity ZSTATE                        as projection on ECLAIM.ZSTATE;

    entity ZUSER_TYPE                    as projection on ECLAIM.ZUSER_TYPE;

    entity ZROLE                         as projection on ECLAIM.ZROLE;

    entity ZDEPARTMENT                   as projection on ECLAIM.ZDEPARTMENT;

    entity ZJOB_GROUP                    as projection on ECLAIM.ZJOB_GROUP;

    entity ZEMP_TYPE                     as projection on ECLAIM.ZEMP_TYPE;

    entity ZREGION                       as projection on ECLAIM.ZREGION;

    entity ZRATE_KM                      as projection on ECLAIM.ZRATE_KM;

    entity ZSUBMISSION_TYPE              as projection on ECLAIM.ZSUBMISSION_TYPE;

    entity ZOFFICE_LOCATION              as projection on ECLAIM.ZOFFICE_LOCATION;

    entity ZOFFICE_DISTANCE              as projection on ECLAIM.ZOFFICE_DISTANCE;

    entity ZLOC_TYPE                     as projection on ECLAIM.ZLOC_TYPE;

    entity ZMATERIAL_GROUP               as projection on ECLAIM.ZMATERIAL_GROUP;

    entity ZINDIV_GROUP                  as projection on ECLAIM.ZINDIV_GROUP;

    entity ZLOG                          as projection on ECLAIM.ZLOG;

    @cds.redirection.target
    entity ZTRAIN_COURSE_PART            as projection on ECLAIM.ZTRAIN_COURSE_PART;

    entity ZEMP_DEPENDENT                as projection on ECLAIM.ZEMP_DEPENDENT;

    entity ZBUDGET                       as projection on ECLAIM.ZBUDGET;

    entity ZVEHICLE_OWNERSHIP            as projection on ECLAIM.ZVEHICLE_OWNERSHIP;

    entity ZCOST_CENTER                  as projection on ECLAIM.ZCOST_CENTER;

    entity ZEMP_RELATIONSHIP             as projection on ECLAIM.ZEMP_RELATIONSHIP;

    entity ZINTERNAL_ORDER               as projection on ECLAIM.ZINTERNAL_ORDER;

    entity ZGL_ACCOUNT                   as projection on ECLAIM.ZGL_ACCOUNT;

    entity ZMARITAL_CAT                  as projection on ECLAIM.ZMARITAL_CAT;

    entity ZPROJECT_HDR 
        as projection on ECLAIM.ZPROJECT_HDR {
            *,
            ZEMP_MASTER.EEID  as PROJECT_OWNER_EEID,
            ZEMP_MASTER.NAME  as PROJECT_OWNER_NAME,
            ZEMP_MASTER.EMAIL as PROJECT_OWNER_EMAIL
        };

    entity ZBRANCH                       as projection on ECLAIM.ZBRANCH;

    entity ZEMP_CA_PAYMENT               as projection on ECLAIM.ZEMP_CA_PAYMENT;

    entity ZPERDIEM_ENT                  as projection on ECLAIM.ZPERDIEM_ENT;

    entity ZHOUSING_LOAN_SCHEME          as projection on ECLAIM.ZHOUSING_LOAN_SCHEME;

    entity ZLENDER_NAME                  as projection on ECLAIM.ZLENDER_NAME;

    entity ZREJECT_REASON                as projection on ECLAIM.ZREJECT_REASON;

    entity ZCURRENCY                     as projection on ECLAIM.ZCURRENCY;

    entity ZMOBILE_CATEGORY_PURPOSE      as projection on ECLAIM.ZMOBILE_CATEGORY_PURPOSE;

    entity ZVEHICLE_CLASS                as projection on ECLAIM.ZVEHICLE_CLASS;

    entity ZINSURANCE_PROVIDER           as projection on ECLAIM.ZINSURANCE_PROVIDER;

    type UserRoles {
        isClaimant    : Boolean;
        isApprover    : Boolean;
        isDTDAdmin    : Boolean;
        isAdminSystem : Boolean;
        isAdminCC     : Boolean;
    }

    type UserInfo {
        id          : String;
        userType    : String;
        costcenters : String;
        userId      : String;
        name        : String;
        position    : String;
        origin      : String;
        grade       : String;
        department  : String;
        user        : String;
        roles       : UserRoles;
    }

    function getUserType()                                                                               returns UserInfo;
    
    function checkClaimAccess(sId: String)                                                                returns Boolean;

    action   sendEmail(ApproverName: String,
                       SubmissionDate: String,
                       ClaimantName: String,
                       InstanceID: String,
                       ClaimType: String,
                       ClaimID: String,
                       RecipientName: String,
                       Action: String,
                       ReceiverEmail: String,
                       CCEmail: String,
                       EmailTitle: String,
                       EmailBody: String,
                       NextApproverName: String,
                       RejectReason: String,
                       ApproverComments: String)                                                         returns Response;

    entity ZINSURANCE_PACKAGE            as projection on ECLAIM.ZINSURANCE_PACKAGE;

    entity ZPROFESIONAL_BODY             as projection on ECLAIM.ZPROFESIONAL_BODY;

    entity ZSTUDY_LEVELS                 as projection on ECLAIM.ZSTUDY_LEVELS;

    entity ZTRANSFER_MODE                as projection on ECLAIM.ZTRANSFER_MODE;

    entity ZTRANSPORT_PASSING            as projection on ECLAIM.ZTRANSPORT_PASSING;

    entity ZTRAVEL_TYPE                  as projection on ECLAIM.ZTRAVEL_TYPE;

    entity ZFAMILY_TIMING                as projection on ECLAIM.ZFAMILY_TIMING;

    entity ZSPORTS_REPRESENTATION        as projection on ECLAIM.ZSPORTS_REPRESENTATION;

    entity ZPOSITION_EVENT_REASON        as projection on ECLAIM.ZPOSITION_EVENT_REASON;

    entity ZEMP_DEPENDENT_TYPE           as projection on ECLAIM.ZEMP_DEPENDENT_TYPE;

    entity ZCLAIM_BASIS                  as projection on ECLAIM.ZCLAIM_BASIS;

    entity ZHOTEL_LODGING                as projection on ECLAIM.ZHOTEL_LODGING;

    entity ZFARE_TYPE                    as projection on ECLAIM.ZFARE_TYPE;

    entity ZMETER_CUBE                   as projection on ECLAIM.ZMETER_CUBE;

    entity ZTRAVEL_DAYS                  as projection on ECLAIM.ZTRAVEL_DAYS;

    entity ZELIGIBILITY_RULE             as projection on ECLAIM.ZELIGIBILITY_RULE;

    entity ZWORKFLOW_STEP                as projection on ECLAIM.ZWORKFLOW_STEP;

    entity ZWORKFLOW_RULE                as projection on ECLAIM.ZWORKFLOW_RULE;

    @cds.redirection.target
    entity ZAPPROVER_DETAILS_CLAIMS      as projection on ECLAIM.ZAPPROVER_DETAILS_CLAIMS;

    @cds.redirection.target
    entity ZAPPROVER_DETAILS_PREAPPROVAL as projection on ECLAIM.ZAPPROVER_DETAILS_PREAPPROVAL;

    entity ZSUBSTITUTION_RULES           as projection on ECLAIM.ZSUBSTITUTION_RULES;

    entity ZSUBSTITUTION_RULES_CONFIG    as
        projection on ECLAIM.ZSUBSTITUTION_RULES {
                @Core.Computed
            key SUBSTITUTE_RULE_ID,
                ZEMP_MASTER_USER.NAME as APPROVER_NAME,
                ZEMP_MASTER_SUBS.NAME as SUBSTITUTE_NAME, *
        };

    entity ZDB_STRUCTURE                 as projection on ECLAIM.ZDB_STRUCTURE;

    type PreApproveClaims {
        REQUEST_ID     : String;
        REQUEST_SUB_ID : String;
    }

    action   batchUpdatePreApproved(PreApprove: many PreApproveClaims)                                   returns Response;

    function updateDisbursementStatus()                                                                  returns array of Response;

    entity ZDISBURSEMENT_STATUS          as projection on ECLAIM.ZDISBURSEMENT_STATUS;

    action   batchCreateCourse(course: many ZTRAIN_COURSE_PART)                                          returns Response;


    type BudgetProcessResult {
        status          : String;
        year            : String;
        internalorder   : String;
        commitment_item : String;
        fund_center     : String;
        materialgroup   : String;
        currentBudget   : Decimal(15, 2);
        budgetBalance   : Decimal(15, 2);
    }


    action   batchCreateBudget(budget: many ZBUDGET)                                                     returns BudgetProcessResult;

    entity ZROLEHIERARCHY                as projection on ECLAIM.ZROLEHIERARCHY;
    entity ZCONSTANTS                    as projection on ECLAIM.ZCONSTANTS;

    entity ZCLM_APPR_REQ_STAT            as projection on ECLAIM.ZCLM_APPR_REQ_STAT;
    action   onFinalApproveInsert(ApproveRequest: many ZCLM_APPR_REQ_STAT)                               returns Response;

    type DisbursementUpdateInput {
        REQUEST_ID          : String;
        DISBURSEMENT_STATUS : String(2);
    }

    action   batchDisbursementUpdate(disbursement: many DisbursementUpdateInput)                         returns many ZEMP_CA_PAYMENT;

    type ApproverDetails {
        ID                     : String;
        LEVEL                  : Integer;
        APPROVER_ID            : String;
        SUBSTITUTE_APPROVER_ID : String;
        STATUS                 : String;
        REJECT_REASON_ID       : String(3);
        PROCESS_TIMESTAMP      : String;
        COMMENT                : String;
    }

    action   UpdateApproverDetails(aPayloadToCreateApproverDetailsTable: many ApproverDetails)           returns Response;

    action   DeleteApproverDetails(ID: String)                                                           returns Response;

    type eligibleCheck {
        MOBILE_BILL_ELIGIBLE    : Boolean;
        MOBILE_BILL_ELIG_AMOUNT : Decimal(15, 2);
    }

    type EligibilityPayload {
        CheckFields   : many EligibilityCheckFields;
        ClaimType     : String;
        ClaimTypeItem : String;
        EmpId         : String;
        RecordId      : String;
        RecordSubId   : String;
    }

    type EligibilityCheckFields {
        fieldName : String;
        value     : LargeString @Core.MediaType: 'application/json';
        result    : LargeString @Core.MediaType: 'application/json';
    }

    action   EligibilityCheck(aPayload: many EligibilityPayload)                                         returns many Response;

    function getApprovedCashAdvanceAmount(sRequestId: String)                                            returns Decimal(16, 2);

    type perdiem {
        amount          : Decimal(15, 2);
        daily_allowance : Decimal(15, 2);
        currency_code   : String;
        tips_amount     : Decimal;
    }

    function getAmountEntitlement(employeeid: String,
                                  day: Integer,
                                  hours: Decimal(5, 1),
                                  location: String,
                                  claimtypeid: String,
                                  claimtypeitem: String,
                                  breakfast: Integer,
                                  lunch: Integer,
                                  dinner: Integer,
                                  exclude_tips: Boolean,
                                  dependent: Integer)                                                    returns perdiem;

    action   getMeterCubeEntitlement(selectedDependents: array of String)                                returns Decimal(15, 2);

    type meterCubeAmount {
        entitled : Decimal(15, 2);
        amount   : Decimal(15, 2);
    }

    action   calculatePengangkutanLautAmount(actualMeterCube: Decimal(15, 2),
                                             actualAmount: Decimal(15, 2),
                                             selectedDependents: array of String)                        returns meterCubeAmount;

    type matawangAmount {
        percentage : Decimal(15, 2);
        amount     : Decimal(15, 2);
    }

    action   calculateMatawangAmount(claimItems: LargeString)                                            returns matawangAmount;

    entity ZCLM_TYPE_EXCEPTION_LIST      as projection on ECLAIM.ZCLM_TYPE_EXCEPTION_LIST;

    function checkDefaultCostCenter(sClaimTypeId: String)                                                returns String;

    type rateperkm {
        id    : String;
        value : Decimal(34);
    }

    function getRatePerKm(sVehicleType: String, sClaimTypeItem: String, dRateDate: Date)                 returns rateperkm;

    function getMarriageCategoryBasedOnStatus()                                                          returns String;

    function getUserEligibleAmountEPengakut()                                                            returns Decimal(16, 2);

    function getUserClaimStatusEPengakut()                                                               returns String;

    function getUserEligibleAmountLodging(sClaimType: String,
                                          sClaimTypeItem: String)                                        returns Decimal(16, 2);

    type reminders {
        empName     : String;
        empEmail    : String;
        ccEmail     : String;
        tripEndDate : String;
        scenario    : String;
        milestone   : String;
    }

    function getEmailReminder()                                                                          returns array of reminders;

    function getOfficeDistance(sFromState: String,
                               sFromOffice: String,
                               sToState: String,
                               sToOffice: String, )                                                      returns String;

    action   CheckUserClaimTypes(ID: String)                                                             returns many Response;

    type PreApprovalUsageCheck {
        isUsed : Boolean
    }

    function checkPreApprovalUsage(requestID: String)                                                    returns PreApprovalUsageCheck;

    type ParticipantKey {
        REQUEST_ID      : String;
        REQUEST_SUB_ID  : String;
        PARTICIPANTS_ID : String;
    }

    action   deleteParticipants(participants: array of ParticipantKey)                                   returns Boolean;

    function getLodgingAmount(sClaimTypeId: String,
                              sClaimTypeItemId: String,
                              sEmpId: String)                                                            returns Decimal(15, 2);

    //IND1 - Spouse_Child
    function getNumberOfFamilyMembers(IND: String)                                                       returns Integer;

    type DaratAmounts {
        fAmount  : Decimal(15, 2);
        fRate    : Decimal(15, 2);
        bMinimum : Boolean
    }

    function getPengangkutanDaratAmount(sRegion: String,
                                        fKilometer: Decimal(10, 2),
                                        sMaritalCategory: String)                                        returns DaratAmounts;

    type PemPindahAmount {
        fAmount      : Decimal(15, 2);
        fPercentage  : Decimal(15, 2);
        fFinalAmount : Decimal(15, 2);
    }

    function getUserEligibleAmountPemPindah(sRegion: String,
                                            sClaimType: String,
                                            sClaimTypeItem: String,
                                            sTravelAloneFamily: String,
                                            sTravelFamilyNowLater: String)                               returns PemPindahAmount;


    type JenazahEligibleAmount {
        iAmount : Decimal(16, 2);
    }

    function getJenazahEligibleAmount(sTransportPassingID: String,
                                      sClaimType: String,
                                      sClaimTypeItem: String)                                            returns JenazahEligibleAmount;

    function checkElaunTukarEligible(IS_CLAIM: Boolean)                                                  returns Boolean;

    type LodgingOverseaAmountAndCat {
        sCategory       : String;
        iEligibleAmount : Decimal(16, 2);
    }

    function getLodgingOverseaAmountAndCat(sCountry: String, sClaimType: String, sClaimTypeItem: String) returns LodgingOverseaAmountAndCat;

    action   updateApproverHeader(sRecordId: String,
                                  sStatus: String)                                                       returns Response;

    type Roundtripamount {
        fFinalAmount : Decimal(15, 2);
    }

    function calculateRoundTripKM(fKM: Decimal(15, 2))                                                   returns Roundtripamount;

    entity ZEMP_APPROVER_REQUEST_DETAILS as
        projection on ECLAIM.ZAPPROVER_DETAILS_PREAPPROVAL {
            key PREAPPROVAL_ID,
            key LEVEL,
                STATUS,
                ZSTATUS.STATUS_DESC,
                APPROVER_ID,
                ZEMP_MASTER_APPROVER.NAME         as APPROVER_NAME,
                ZEMP_MASTER_APPROVER.EMAIL        as APPROVER_EMAIL,
                SUBSTITUTE_APPROVER_ID,
                ZEMP_MASTER_SUBS.NAME             as SUBSTITUTE_NAME,
                ZEMP_MASTER_SUBS.EMAIL            as SUBSTITUTE_EMAIL,
                ZREQUEST_HEADER.OBJECTIVE_PURPOSE,
                ZREQUEST_HEADER.EMP_ID,
                ZREQUEST_HEADER.ZEMP_MASTER.NAME  as EMPLOYEE_NAME,
                ZREQUEST_HEADER.ZEMP_MASTER.EMAIL as EMPLOYEE_EMAIL,
                ZREQUEST_HEADER.REQUEST_DATE,
                ZREQUEST_HEADER.CASH_ADVANCE,
                ZREQUEST_HEADER.PREAPPROVAL_AMOUNT,
                REJECT_REASON_ID,
                ZREJECT_REASON.REASON_DESC,
                PROCESS_TIMESTAMP,
                COMMENT,
                modifiedAt
        };

    entity ZEMP_APPROVER_CLAIM_DETAILS   as
        projection on ECLAIM.ZAPPROVER_DETAILS_CLAIMS {
            key CLAIM_ID,
            key LEVEL,
                STATUS,
                ZSTATUS.STATUS_DESC,
                APPROVER_ID,
                ZEMP_MASTER_APPROVER.NAME       as APPROVER_NAME,
                ZEMP_MASTER_APPROVER.EMAIL      as APPROVER_EMAIL,
                SUBSTITUTE_APPROVER_ID,
                ZEMP_MASTER_SUBS.NAME           as SUBSTITUTE_NAME,
                ZEMP_MASTER_SUBS.EMAIL          as SUBSTITUTE_EMAIL,
                ZCLAIM_HEADER.EMP_ID,
                ZCLAIM_HEADER.ZEMP_MASTER.NAME  as EMPLOYEE_NAME,
                ZCLAIM_HEADER.ZEMP_MASTER.EMAIL as EMPLOYEE_EMAIL,
                ZCLAIM_HEADER.PURPOSE,
                ZCLAIM_HEADER.SUBMITTED_DATE,
                ZCLAIM_HEADER.FINAL_AMOUNT_TO_RECEIVE,
                ZCLAIM_HEADER.TOTAL_CLAIM_AMOUNT,
                ZCLAIM_HEADER.PREAPPROVED_AMOUNT,
                REJECT_REASON_ID,
                ZREJECT_REASON.REASON_DESC,
                PROCESS_TIMESTAMP,
                COMMENT,
                modifiedAt
        };

    view ZAPPROVER_REQUEST_PIVOT as
        select from ZEMP_APPROVER_REQUEST_DETAILS {
            key PREAPPROVAL_ID,

                max(case
                        when LEVEL = 1
                             then APPROVER_ID
                    end) as APPROVER1      : String,
                max(case
                        when LEVEL = 1
                             then APPROVER_NAME
                    end) as APPROVER1_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 1
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER1_TS   : String,

                max(case
                        when LEVEL = 2
                             then APPROVER_ID
                    end) as APPROVER2      : String,
                max(case
                        when LEVEL = 2
                             then APPROVER_NAME
                    end) as APPROVER2_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 2
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER2_TS   : String,

                max(case
                        when LEVEL = 3
                             then APPROVER_ID
                    end) as APPROVER3      : String,
                max(case
                        when LEVEL = 3
                             then APPROVER_NAME
                    end) as APPROVER3_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 3
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER3_TS   : String,

                max(case
                        when LEVEL = 4
                             then APPROVER_ID
                    end) as APPROVER4      : String,
                max(case
                        when LEVEL = 4
                             then APPROVER_NAME
                    end) as APPROVER4_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 4
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER4_TS   : String,

                max(case
                        when LEVEL = 5
                             then APPROVER_ID
                    end) as APPROVER5      : String,
                max(case
                        when LEVEL = 5
                             then APPROVER_NAME
                    end) as APPROVER5_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 5
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER5_TS   : String
        }
        group by
            PREAPPROVAL_ID;

    view ZAPPROVER_CLAIM_PIVOT as
        select from ZEMP_APPROVER_CLAIM_DETAILS {
            key CLAIM_ID,

                max(case
                        when LEVEL = 1
                             then APPROVER_ID
                    end) as APPROVER1      : String,
                max(case
                        when LEVEL = 1
                             then APPROVER_NAME
                    end) as APPROVER1_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 1
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER1_TS   : String,

                max(case
                        when LEVEL = 2
                             then APPROVER_ID
                    end) as APPROVER2      : String,
                max(case
                        when LEVEL = 2
                             then APPROVER_NAME
                    end) as APPROVER2_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 2
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER2_TS   : String,

                max(case
                        when LEVEL = 3
                             then APPROVER_ID
                    end) as APPROVER3      : String,
                max(case
                        when LEVEL = 3
                             then APPROVER_NAME
                    end) as APPROVER3_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 3
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER3_TS   : String,

                max(case
                        when LEVEL = 4
                             then APPROVER_ID
                    end) as APPROVER4      : String,
                max(case
                        when LEVEL = 4
                             then APPROVER_NAME
                    end) as APPROVER4_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 4
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER4_TS   : String,

                max(case
                        when LEVEL = 5
                             then APPROVER_ID
                    end) as APPROVER5      : String,
                max(case
                        when LEVEL = 5
                             then APPROVER_NAME
                    end) as APPROVER5_NAME : String,
                TO_VARCHAR(
                    max(case
                            when LEVEL = 5
                                 then PROCESS_TIMESTAMP
                        end), 'dd Mon yyyy HH12:MI:SS AM'
                )        as APPROVER5_TS   : String
        }
        group by
            CLAIM_ID;

    entity ZEMP_REQUEST_REPORT_SUMMARY   as
        select from ECLAIM.ZREQUEST_HEADER as HEADER
        left join ZAPPROVER_REQUEST_PIVOT as PIVOT
            on PIVOT.PREAPPROVAL_ID = HEADER.REQUEST_ID
        {
            key REQUEST_ID,
                EMP_ID,
                REQUEST_TYPE_ID,
                ZREQUEST_TYPE.REQUEST_TYPE_DESC,
                CASH_ADVANCE_DATE,

                COST_CENTER,
                ZCOST_CENTER.COST_CENTER_DESC,

                ALTERNATE_COST_CENTER,
                COSTCENTER.COST_CENTER_DESC as ALT_COST_CENTER_DESC,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then ALTERNATE_COST_CENTER
                        else COST_CENTER
                    end as String(50)
                )                           as CHARGING_COST_CENTER,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then COSTCENTER.COST_CENTER_DESC
                        else ZCOST_CENTER.COST_CENTER_DESC
                    end as String(255)
                )                           as CHARGING_COST_CENTER_DESC,

                PREAPPROVAL_AMOUNT,
                CASH_ADVANCE,
                OBJECTIVE_PURPOSE,
                TRIP_START_DATE,
                TRIP_END_DATE,
                EVENT_START_DATE,
                EVENT_END_DATE,
                LOCATION,
                TYPE_OF_TRANSPORTATION,
                REMARK,
                ZEMP_MASTER.UNIT_SECTION,
                ZEMP_MASTER.ZBRANCH.BRANCH_DESC,
                REQUEST_DATE,
                STATUS,
                ZSTATUS.STATUS_DESC,
                ZEMP_MASTER.NAME,
                ZEMP_MASTER.GRADE,
                ZEMP_MASTER.DEP,
                ZEMP_MASTER.ZDEPARTMENT.DEPARTMENT_DESC,
                ZEMP_MASTER.POSITION_NAME,
                PIVOT.APPROVER1,
                PIVOT.APPROVER1_NAME,
                PIVOT.APPROVER1_TS,
                PIVOT.APPROVER2,
                PIVOT.APPROVER2_NAME,
                PIVOT.APPROVER2_TS,
                PIVOT.APPROVER3,
                PIVOT.APPROVER3_NAME,
                PIVOT.APPROVER3_TS,
                PIVOT.APPROVER4,
                PIVOT.APPROVER4_NAME,
                PIVOT.APPROVER4_TS,
                PIVOT.APPROVER5,
                PIVOT.APPROVER5_NAME,
                PIVOT.APPROVER5_TS,
                LAST_PUSH_BACK_DATE,
                LAST_APPROVED_DATE,
                CASH_ADVANCE_DATE           as PAYMENT_DATE,
                SUBMITTED_DATE,
                CLAIM_TYPE_ID,
                ZCLAIM_TYPE.CLAIM_TYPE_DESC,
                ZCLAIM_TYPE.GL_ACCOUNT,
                ZCLAIM_TYPE.ZGL_ACCOUNT.GL_ACCOUNT_DESC,
                createdBy,
                IND_OR_GROUP,
                ZINDIV_GROUP.IND_OR_GROUP_DESC,
                // Calculate the difference between Submitted and Last Approved date
                days_between(
                    HEADER.SUBMITTED_DATE, HEADER.LAST_APPROVED_DATE
                )                           as DAYS_APPROVED : Integer
        };

    entity ZEMP_REQUEST_REPORT_DETAILS   as
        select from ECLAIM.ZREQUEST_HEADER as HEADER
        left join ZAPPROVER_REQUEST_PIVOT as PIVOT
            on PIVOT.PREAPPROVAL_ID = HEADER.REQUEST_ID
        {
            key REQUEST_ID,
            key ZREQUEST_ITEM.REQUEST_SUB_ID,
                EMP_ID,
                REQUEST_TYPE_ID,
                ZREQUEST_TYPE.REQUEST_TYPE_DESC,
                CASH_ADVANCE_DATE,

                COST_CENTER,
                ZCOST_CENTER.COST_CENTER_DESC,

                ALTERNATE_COST_CENTER,
                COSTCENTER.COST_CENTER_DESC                                    as ALT_COST_CENTER_DESC,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then ALTERNATE_COST_CENTER
                        else COST_CENTER
                    end as String(50)
                )                                                              as CHARGING_COST_CENTER,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then COSTCENTER.COST_CENTER_DESC
                        else ZCOST_CENTER.COST_CENTER_DESC
                    end as String(255)
                )                                                              as CHARGING_COST_CENTER_DESC,

                PREAPPROVAL_AMOUNT,
                CASH_ADVANCE,
                OBJECTIVE_PURPOSE,
                TRIP_START_DATE,
                TRIP_END_DATE,
                EVENT_START_DATE,
                EVENT_END_DATE,
                LOCATION,
                TYPE_OF_TRANSPORTATION,
                STATUS,
                ZSTATUS.STATUS_DESC,
                ZREQUEST_ITEM.CLAIM_TYPE_ID,
                ZREQUEST_ITEM.CLAIM_TYPE_ITEM_ID,
                ZREQUEST_ITEM.ZCLAIM_TYPE_ITEM.CLAIM_TYPE_ITEM_DESC,
                ZREQUEST_ITEM.EST_AMOUNT,
                ZREQUEST_ITEM.EST_NO_PARTICIPANT,
                REQUEST_DATE,
                ZREQUEST_ITEM.CASH_ADVANCE                                     as CASH_ADV_YES_NO,
                ZREQUEST_ITEM.START_DATE,
                ZREQUEST_ITEM.END_DATE,
                ZREQUEST_ITEM.REMARK,
                ZEMP_MASTER.UNIT_SECTION,
                ZEMP_MASTER.ZBRANCH.BRANCH_DESC,
                ZEMP_MASTER.NAME,
                ZEMP_MASTER.GRADE,
                ZEMP_MASTER.DEP,
                ZEMP_MASTER.ZDEPARTMENT.DEPARTMENT_DESC,
                ZEMP_MASTER.POSITION_NAME,
                ZREQUEST_ITEM.DECLARE_CLUB_MEMBERSHIP,
                ZREQUEST_ITEM.KWSP_SPORTS_REPRESENTATION,
                ZREQUEST_ITEM.ZSPORTS_REPRESENTATION.SPORTS_REPRESENTATION_DESC,
                ZREQUEST_ITEM.SPORTS_CLAIM_DISCLAIMER,
                ZREQUEST_ITEM.VEHICLE_OWNERSHIP_ID,
                ZREQUEST_ITEM.ZVEHICLE_OWNERSHIP.VEHICLE_OWNERSHIP_DESC,
                ZREQUEST_ITEM.MODE_OF_TRANSFER,
                ZREQUEST_ITEM.ZTRANSFER_MODE.TRANSFER_MODE_DESC,
                ZREQUEST_ITEM.TRANSFER_DATE,
                ZREQUEST_ITEM.NO_OF_DAYS,
                ZREQUEST_ITEM.MARRIAGE_CATEGORY,
                ZREQUEST_ITEM.ZMARITAL_CAT.MARRIAGE_CATEGORY_DESC,
                ZREQUEST_ITEM.FAMILY_COUNT,
                ZREQUEST_ITEM.GL_ACCOUNT,
                ZREQUEST_ITEM.MATERIAL_CODE,
                PIVOT.APPROVER1,
                PIVOT.APPROVER1_NAME,
                PIVOT.APPROVER1_TS,
                PIVOT.APPROVER2,
                PIVOT.APPROVER2_NAME,
                PIVOT.APPROVER2_TS,
                PIVOT.APPROVER3,
                PIVOT.APPROVER3_NAME,
                PIVOT.APPROVER3_TS,
                PIVOT.APPROVER4,
                PIVOT.APPROVER4_NAME,
                PIVOT.APPROVER4_TS,
                PIVOT.APPROVER5,
                PIVOT.APPROVER5_NAME,
                PIVOT.APPROVER5_TS,
                LAST_PUSH_BACK_DATE,
                SUBMITTED_DATE,
                LAST_APPROVED_DATE,
                CASH_ADVANCE_DATE                                              as PAYMENT_DATE,
                CLAIM_TYPE_ID                                                  as CLAIM_TYPE_HEADER,
                ZCLAIM_TYPE.CLAIM_TYPE_DESC                                    as CLAIM_TYPE_DESC_HEADER,
                createdBy,
                ZREQUEST_ITEM.COURSE_TITLE,
                ZREQUEST_ITEM.KILOMETER,
                ZREQUEST_ITEM.RATE_PER_KM,
                ZREQUEST_ITEM.FLIGHT_CLASS,
                ZREQUEST_ITEM.ZFLIGHT_CLASS.FLIGHT_CLASS_DESC,
                ZREQUEST_ITEM.LOCATION_TYPE,
                ZREQUEST_ITEM.ZLOC_TYPE.LOC_TYPE_DESC,
                ZREQUEST_ITEM.COUNTRY,
                ZREQUEST_ITEM.ZCOUNTRY.COUNTRY_DESC,
                ZREQUEST_ITEM.FROM_STATE_ID,
                ZREQUEST_ITEM.ZSTATE.STATE_DESC                                as FROM_STATE_DESC,
                ZREQUEST_ITEM.TO_STATE_ID,
                ZREQUEST_ITEM.ZTOSTATE.STATE_DESC                              as TO_STATE_DESC,
                ZREQUEST_ITEM.FROM_LOCATION,
                ZREQUEST_ITEM.FROM_LOCATION_OFFICE,
                ZREQUEST_ITEM.ZOFFICE_DISTANCE.ZOFFICE_LOCATION.LOCATION_DESC  as FROM_LOCATION_DESC,
                ZREQUEST_ITEM.TO_LOCATION,
                ZREQUEST_ITEM.TO_LOCATION_OFFICE,
                ZREQUEST_ITEM.ZOFFICE_DISTANCE.ZOFFICE_LOCATION1.LOCATION_DESC as TO_LOCATION_DESC,
                ZREQUEST_ITEM.MOBILE_CATEGORY_PURPOSE_ID,
                ZREQUEST_ITEM.ZMOBILE_CATEGORY_PURPOSE.MOBILE_CATEGORY_PURPOSE_DESC,
                ZREQUEST_ITEM.TOLL,
                ZREQUEST_ITEM.VEHICLE_TYPE,
                ZREQUEST_ITEM.ZVEHICLE_TYPE.VEHICLE_TYPE_DESC,
                ZREQUEST_ITEM.REGION,
                ZREQUEST_ITEM.ZREGION.REGION_DESC,
                ZREQUEST_ITEM.ROOM_TYPE,
                ZREQUEST_ITEM.ZROOM_TYPE.ROOM_TYPE_DESC,
                ZREQUEST_ITEM.LODGING_CATEGORY,
                ZREQUEST_ITEM.ZLODGING_CAT.LODGING_CATEGORY_DESC,
                ZREQUEST_ITEM.AREA,
                ZREQUEST_ITEM.ZAREA.AREA_DESC,
                ZREQUEST_ITEM.START_TIME,
                ZREQUEST_ITEM.END_TIME,
                ZREQUEST_ITEM.DEPENDENT,
                ZREQUEST_ITEM.METER_CUBE_ENTITLED,
                ZREQUEST_ITEM.METER_CUBE_ACTUAL,
                ZREQUEST_ITEM.FARE_TYPE_ID,
                ZREQUEST_ITEM.ZFARE_TYPE.FARE_TYPE_DESC,
                ZREQUEST_ITEM.VEHICLE_CLASS_ID,
                ZREQUEST_ITEM.ZVEHICLE_CLASS.VEHICLE_CLASS_DESC,
                ZREQUEST_ITEM.PURPOSE,
                ZREQUEST_ITEM.DEPARTURE_TIME,
                ZREQUEST_ITEM.ARRIVAL_TIME,
                ZREQUEST_ITEM.TOTAL_TRAVELLER,
                // Calculate the difference between Submitted and Last Approved date
                days_between(
                    HEADER.SUBMITTED_DATE, HEADER.LAST_APPROVED_DATE
                )                                                              as DAYS_APPROVED : Integer
        };


    entity ZEMP_CLAIM_REPORT_SUMMARY     as
        select from ECLAIM.ZCLAIM_HEADER as HEADER
        left join ZAPPROVER_CLAIM_PIVOT as PIVOT
            on PIVOT.CLAIM_ID = HEADER.CLAIM_ID
        {
            key HEADER.CLAIM_ID,
                EMP_ID,
                ZREQUEST_HEADER.REQUEST_ID,
                ZREQUEST_HEADER.REQUEST_DATE,
                CLAIM_TYPE_ID,
                ZCLAIM_TYPE.CLAIM_TYPE_DESC,
                ZCLAIM_TYPE.GL_ACCOUNT,
                ZEMP_MASTER.NAME,
                ZEMP_MASTER.GRADE,
                ZEMP_MASTER.DEP,
                ZEMP_MASTER.ZDEPARTMENT.DEPARTMENT_DESC,
                ZEMP_MASTER.POSITION_NAME,
                SUBMISSION_TYPE,
                ZSUBMISSION_TYPE.SUBMISSION_TYPE_DESC,
                SUBMITTED_DATE,
                ZREQUEST_HEADER.CASH_ADVANCE_DATE,
                LAST_APPROVED_DATE,
                PAYMENT_DATE,
                STATUS_ID,
                ZSTATUS.STATUS_DESC,

                COST_CENTER,
                COSTCENTER.COST_CENTER_DESC,

                ALTERNATE_COST_CENTER,
                ZCOST_CENTER.COST_CENTER_DESC as ALT_COST_CENTER_DESC,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             and ALTERNATE_COST_CENTER <> ''
                             then ALTERNATE_COST_CENTER
                        else COST_CENTER
                    end as String
                )                             as CHARGING_COST_CENTER,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             and ALTERNATE_COST_CENTER <> ''
                             then ZCOST_CENTER.COST_CENTER_DESC
                        else COSTCENTER.COST_CENTER_DESC
                    end as String
                )                             as CHARGING_COST_CENTER_DESC,

                FINAL_AMOUNT_TO_RECEIVE,
                TOTAL_CLAIM_AMOUNT,
                CASH_ADVANCE_AMOUNT,
                PURPOSE,
                COMMENT,
                TRIP_START_DATE,
                TRIP_END_DATE,
                LOCATION,

                PIVOT.APPROVER1,
                PIVOT.APPROVER1_NAME,
                PIVOT.APPROVER1_TS,

                PIVOT.APPROVER2,
                PIVOT.APPROVER2_NAME,
                PIVOT.APPROVER2_TS,

                PIVOT.APPROVER3,
                PIVOT.APPROVER3_NAME,
                PIVOT.APPROVER3_TS,

                PIVOT.APPROVER4,
                PIVOT.APPROVER4_NAME,
                PIVOT.APPROVER4_TS,

                PIVOT.APPROVER5,
                PIVOT.APPROVER5_NAME,
                PIVOT.APPROVER5_TS,

                ZEMP_MASTER.UNIT_SECTION,
                ZTRAIN_COURSE_PART.COURSE_ID,
                ZTRAIN_COURSE_PART.COURSE_DESC,
                ZTRAIN_COURSE_PART.SESSION_NUMBER,

                LAST_PUSH_BACK_DATE,
                createdBy,

                days_between(
                    HEADER.SUBMITTED_DATE, HEADER.LAST_APPROVED_DATE
                )                             as DAYS_APPROVED : Integer,

                ZEMP_MASTER.ZBRANCH.BRANCH_DESC
        };

    entity ZEMP_CLAIM_REPORT_DETAILS     as
        select from ECLAIM.ZCLAIM_HEADER as HEADER
        left join ZAPPROVER_CLAIM_PIVOT as PIVOT
            on PIVOT.CLAIM_ID = HEADER.CLAIM_ID
        {
            key HEADER.CLAIM_ID,
            key ZCLAIM_ITEM.CLAIM_SUB_ID,
                EMP_ID,
                ZEMP_MASTER.NAME,
                ZEMP_MASTER.GRADE,
                ZEMP_MASTER.DEP,
                ZEMP_MASTER.ZDEPARTMENT.DEPARTMENT_DESC,
                ZEMP_MASTER.POSITION_NAME,
                SUBMISSION_TYPE,
                ZSUBMISSION_TYPE.SUBMISSION_TYPE_DESC,
                SUBMITTED_DATE,
                LAST_APPROVED_DATE,
                ZREQUEST_HEADER.CASH_ADVANCE_DATE,
                PAYMENT_DATE,
                STATUS_ID,
                ZSTATUS.STATUS_DESC,

                COST_CENTER,
                COSTCENTER.COST_CENTER_DESC,

                ALTERNATE_COST_CENTER,
                ZCOST_CENTER.COST_CENTER_DESC                                as ALT_COST_CENTER_DESC,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then ALTERNATE_COST_CENTER
                        else COST_CENTER
                    end as String(50)
                )                                                            as CHARGING_COST_CENTER,

                cast(
                    case
                        when ALTERNATE_COST_CENTER is not null
                             then ZCOST_CENTER.COST_CENTER_DESC
                        else COSTCENTER.COST_CENTER_DESC
                    end as String(255)
                )                                                            as CHARGING_COST_CENTER_DESC,

                TOTAL_CLAIM_AMOUNT,
                CASH_ADVANCE_AMOUNT,
                FINAL_AMOUNT_TO_RECEIVE,
                PURPOSE,
                LOCATION,
                CLAIM_TYPE_ID,
                TRIP_START_DATE                                              as TRIP_START_DATE_HEADER,
                TRIP_END_DATE                                                as TRIP_END_DATE_HEADER,
                ZCLAIM_TYPE.CLAIM_TYPE_DESC,
                ZCLAIM_ITEM.CLAIM_TYPE_ITEM_ID,
                ZCLAIM_ITEM.ZCLAIM_TYPE_ITEM.CLAIM_TYPE_ITEM_DESC,
                ZCLAIM_ITEM.REMARK,
                ZCLAIM_ITEM.TRIP_START_DATE,
                ZCLAIM_ITEM.TRIP_START_TIME,
                ZCLAIM_ITEM.TRIP_END_DATE,
                ZCLAIM_ITEM.TRIP_END_TIME,
                ZCLAIM_ITEM.LOCATION                                         as LOCATION_ITEM,
                ZCLAIM_ITEM.PERCENTAGE_COMPENSATION,
                ZCLAIM_ITEM.ACCOUNT_NO,
                ZCLAIM_ITEM.AMOUNT,
                ZCLAIM_ITEM.BILL_DATE,
                ZCLAIM_ITEM.BILL_NO,
                ZCLAIM_ITEM.CLAIM_CATEGORY,
                ZCLAIM_ITEM.COUNTRY,
                ZCLAIM_ITEM.DISCLAIMER,
                ZCLAIM_ITEM.END_DATE,
                ZCLAIM_ITEM.END_TIME,
                ZCLAIM_ITEM.FLIGHT_CLASS,
                ZCLAIM_ITEM.ZFLIGHT_CLASS.FLIGHT_CLASS_DESC,
                ZCLAIM_ITEM.FROM_LOCATION,
                ZCLAIM_ITEM.FROM_LOCATION_OFFICE,
                ZCLAIM_ITEM.ZOFFICE_DISTANCE.ZOFFICE_LOCATION.LOCATION_DESC  as FROM_LOCATION_DESC,
                ZCLAIM_ITEM.KM,
                ZCLAIM_ITEM.LOCATION_TYPE,
                ZCLAIM_ITEM.ZLOC_TYPE.LOC_TYPE_DESC,
                ZCLAIM_ITEM.LODGING_ADDRESS,
                ZCLAIM_ITEM.LODGING_CATEGORY,
                ZCLAIM_ITEM.ZLODGING_CAT.LODGING_CATEGORY_DESC,
                ZCLAIM_ITEM.MARRIAGE_CATEGORY,
                ZCLAIM_ITEM.ZMARITAL_CAT.MARRIAGE_CATEGORY_DESC,
                ZCLAIM_ITEM.AREA,
                ZCLAIM_ITEM.ZAREA.AREA_DESC,
                ZCLAIM_ITEM.NO_OF_FAMILY_MEMBER,
                ZCLAIM_ITEM.PARKING,
                ZCLAIM_ITEM.PHONE_NO,
                ZCLAIM_ITEM.RATE_PER_KM,
                ZCLAIM_ITEM.RECEIPT_DATE,
                ZCLAIM_ITEM.RECEIPT_NUMBER,
                ZCLAIM_ITEM.ROOM_TYPE,
                ZCLAIM_ITEM.ZROOM_TYPE.ROOM_TYPE_DESC,
                ZCLAIM_ITEM.REGION,
                ZCLAIM_ITEM.ZREGION.REGION_DESC,
                ZCLAIM_ITEM.START_DATE,
                ZCLAIM_ITEM.START_TIME,
                ZCLAIM_ITEM.TO_LOCATION,
                ZCLAIM_ITEM.TO_LOCATION_OFFICE,
                ZCLAIM_ITEM.ZOFFICE_DISTANCE.ZOFFICE_LOCATION1.LOCATION_DESC as TO_LOCATION_DESC,
                ZCLAIM_ITEM.TOLL,
                ZCLAIM_ITEM.TOTAL_EXP_AMOUNT,
                ZCLAIM_ITEM.VEHICLE_TYPE,
                ZCLAIM_ITEM.ZVEHICLE_TYPE.VEHICLE_TYPE_DESC,
                ZCLAIM_ITEM.VEHICLE_FARE,
                ZCLAIM_ITEM.EVENT_START_DATE,
                ZCLAIM_ITEM.EVENT_END_DATE,
                ZCLAIM_ITEM.TRAVEL_DURATION_DAY,
                ZCLAIM_ITEM.TRAVEL_DURATION_HOUR,
                ZCLAIM_ITEM.PROVIDED_BREAKFAST,
                ZCLAIM_ITEM.PROVIDED_LUNCH,
                ZCLAIM_ITEM.PROVIDED_DINNER,
                ZCLAIM_ITEM.ENTITLED_BREAKFAST,
                ZCLAIM_ITEM.ENTITLED_LUNCH,
                ZCLAIM_ITEM.ENTITLED_DINNER,
                ZCLAIM_ITEM.ANGGOTA_ID,
                ZCLAIM_ITEM.ANGGOTA_NAME,
                ZCLAIM_ITEM.DEPENDENT_NAME,
                ZCLAIM_ITEM.FROM_STATE_ID,
                ZCLAIM_ITEM.ZSTATE.STATE_DESC                                as FROM_STATE_DESC,
                ZCLAIM_ITEM.TO_STATE_ID,
                ZCLAIM_ITEM.ZTOSTATE.STATE_DESC                              as TO_STATE_DESC,
                ZCLAIM_ITEM.GL_ACCOUNT,
                ZCLAIM_ITEM.MATERIAL_CODE,
                ZREQUEST_HEADER.REQUEST_ID,
                ZREQUEST_HEADER.REQUEST_DATE,

                PIVOT.APPROVER1,
                PIVOT.APPROVER1_NAME,
                PIVOT.APPROVER1_TS,
                PIVOT.APPROVER2,
                PIVOT.APPROVER2_NAME,
                PIVOT.APPROVER2_TS,
                PIVOT.APPROVER3,
                PIVOT.APPROVER3_NAME,
                PIVOT.APPROVER3_TS,
                PIVOT.APPROVER4,
                PIVOT.APPROVER4_NAME,
                PIVOT.APPROVER4_TS,
                PIVOT.APPROVER5,
                PIVOT.APPROVER5_NAME,
                PIVOT.APPROVER5_TS,

                ZEMP_MASTER.UNIT_SECTION,
                ZTRAIN_COURSE_PART.COURSE_ID,
                ZTRAIN_COURSE_PART.COURSE_DESC,
                ZTRAIN_COURSE_PART.SESSION_NUMBER,
                LAST_PUSH_BACK_DATE,
                createdBy,
                ZCLAIM_ITEM.ROUND_TRIP,
                ZCLAIM_ITEM.TYPE_OF_PROFESSIONAL_BODY,
                ZCLAIM_ITEM.ZPROFESIONAL_BODY.PROFESIONAL_BODY_DESC,
                ZCLAIM_ITEM.DISCLAIMER_GALAKAN,
                ZCLAIM_ITEM.TRANSFER_DATE,
                ZCLAIM_ITEM.NO_OF_DAYS,
                ZCLAIM_ITEM.FAMILY_COUNT,
                ZCLAIM_ITEM.FUNERAL_TRANSPORTATION,
                ZCLAIM_ITEM.ZTRANSPORT_PASSING.TRANSPORT_PASSING_DESC,
                ZCLAIM_ITEM.COURSE_TITLE,
                ZCLAIM_ITEM.ACTUAL_AMOUNT,
                ZCLAIM_ITEM.NEED_FOREIGN_CURRENCY,
                ZCLAIM_ITEM.CURRENCY_CODE,
                ZCLAIM_ITEM.ZCURRENCY.CURRENCY_DESC,
                ZCLAIM_ITEM.CURRENCY_RATE,
                ZCLAIM_ITEM.CURRENCY_AMOUNT,
                ZCLAIM_ITEM.REQUEST_APPROVAL_AMOUNT,
                ZCLAIM_ITEM.DEPARTURE_TIME,
                ZCLAIM_ITEM.ARRIVAL_TIME,
                ZCLAIM_ITEM.DEPENDENT,
                ZCLAIM_ITEM.ZEMP_DEPENDENT.DEPENDENT_NO,
                ZCLAIM_ITEM.POLICY_NUMBER,
                ZCLAIM_ITEM.INSURANCE_PROVIDER_ID,
                ZCLAIM_ITEM.ZINSURANCE_PROVIDER.INSURANCE_PROVIDER_DESC,
                ZCLAIM_ITEM.INSURANCE_PROVIDER_NAME,
                ZCLAIM_ITEM.INSURANCE_PURCHASE_DATE,
                ZCLAIM_ITEM.INSURANCE_CERT_START_DATE,
                ZCLAIM_ITEM.INSURANCE_CERT_END_DATE,
                ZCLAIM_ITEM.TRAVEL_DAYS_ID,
                ZCLAIM_ITEM.ZTRAVEL_DAYS.TRAVEL_DAYS_DESC,
                ZCLAIM_ITEM.METER_CUBE_ENTITLED,
                ZCLAIM_ITEM.METER_CUBE_ACTUAL,
                ZCLAIM_ITEM.INSURANCE_PACKAGE_ID,
                ZCLAIM_ITEM.ZINSURANCE_PACKAGE.ZINSURANCE_PACKAGE_DESC,
                ZCLAIM_ITEM.FARE_TYPE_ID,
                ZCLAIM_ITEM.ZFARE_TYPE.FARE_TYPE_DESC,
                ZCLAIM_ITEM.VEHICLE_CLASS_ID,
                ZCLAIM_ITEM.ZVEHICLE_CLASS.VEHICLE_CLASS_DESC,
                ZCLAIM_ITEM.MOBILE_CATEGORY_PURPOSE_ID,
                ZCLAIM_ITEM.ZMOBILE_CATEGORY_PURPOSE.MOBILE_CATEGORY_PURPOSE_DESC,
                ZCLAIM_ITEM.STUDY_LEVELS_ID,
                ZCLAIM_ITEM.ZSTUDY_LEVELS.STUDY_LEVELS_DESC,
                ZCLAIM_ITEM.MODE_OF_TRANSFER,
                ZCLAIM_ITEM.ZTRANSFER_MODE.TRANSFER_MODE_DESC,
                ZCLAIM_ITEM.VEHICLE_OWNERSHIP_ID,
                ZCLAIM_ITEM.ZVEHICLE_OWNERSHIP.VEHICLE_OWNERSHIP_DESC,

                days_between(
                    HEADER.SUBMITTED_DATE, HEADER.LAST_APPROVED_DATE
                )                                                            as DAYS_APPROVED : Integer,

                ZEMP_MASTER.ZBRANCH.BRANCH_DESC
        };

    entity ZCASH_REPAYMENT_SUM           as
        select from ZCLAIM_ITEM {
            key CLAIM_ID,
                sum(AMOUNT) as CASH_REPAYMENT_AMOUNT : Decimal(16, 2)
        }
        where
            CLAIM_TYPE_ITEM_ID = 'CASH_REPAY'
        group by
            CLAIM_ID;

    entity ZEMP_CASHADVANCE_REPORT       as
        select from ECLAIM.ZREQUEST_HEADER as RH
        left join ECLAIM.ZCLAIM_HEADER as CH
            on CH.REQUEST_ID = RH.REQUEST_ID

        left join ZCASH_REPAYMENT_SUM as CR
            on CR.CLAIM_ID = CH.CLAIM_ID
        {
            key RH.REQUEST_ID,
            key CH.CLAIM_ID,

                RH.EMP_ID,
                RH.CLAIM_TYPE_ID,
                RH.OBJECTIVE_PURPOSE,
                RH.STATUS,
                RH.ZSTATUS.STATUS_DESC as REQUEST_STATUS_DESC,

                RH.TRIP_START_DATE,
                RH.TRIP_END_DATE,
                RH.LAST_APPROVED_DATE,
                RH.CASH_ADVANCE,

                CH.SUBMITTED_DATE,
                CH.STATUS_ID,
                CH.ZSTATUS.STATUS_DESC as CLAIM_STATUS_DESC,

                RH.ZEMP_MASTER.NAME,
                RH.ZEMP_MASTER.GRADE,
                RH.ZEMP_MASTER.DEP,
                RH.ZEMP_MASTER.ZDEPARTMENT.DEPARTMENT_DESC,
                RH.ZEMP_MASTER.UNIT_SECTION,
                RH.createdBy,
                RH.ZEMP_MASTER.ZBRANCH.BRANCH_DESC,

                RH.CASH_ADVANCE_DATE   as PAYMENT_DATE,
                coalesce(
                    CH.FINAL_AMOUNT_TO_RECEIVE, 0
                )                      as FINAL_AMOUNT_TO_RECEIVE : Decimal(16, 2),

                coalesce(
                    CR.CASH_REPAYMENT_AMOUNT, 0
                )                      as CASH_REPAYMENT_AMOUNT   : Decimal(16, 2)
        }
        where
            RH.CASH_ADVANCE > 0;

    @restrict: [{
        grant: 'READ',
        to   : 'Admin_System'
    }]
    entity ZREQUEST_SF_SENT_SUM          as
        select from ZREQUEST_ITEM {
            key REQUEST_ID,
                count(
                    REQUEST_SUB_ID
                ) as SF_ITEM_COUNT : Integer
        }
        where
            SEND_TO_SF = true
        group by
            REQUEST_ID;

    @restrict: [{
        grant: 'READ',
        to   : 'Admin_System'
    }]
    entity ZEMP_PAYMENT_REPORT           as
            select from ECLAIM.ZCLAIM_HEADER as CH {
                key CH.CLAIM_ID,
                    CH.EMP_ID,
                    CH.ZEMP_MASTER.NAME  as EMP_NAME,
                    coalesce(
                        CH.FINAL_AMOUNT_TO_RECEIVE, 0
                    )                    as FINAL_AMOUNT_TO_RECEIVE : Decimal(16, 2),
                    coalesce(
                        CH.CASH_ADVANCE_AMOUNT, 0
                    )                    as CASH_ADVANCE            : Decimal(16, 2)
            }
            where
                CH.STATUS_ID = 'STAT05'
        union all
            select from ECLAIM.ZREQUEST_HEADER as RH
            inner join ZREQUEST_SF_SENT_SUM as SF
                on SF.REQUEST_ID = RH.REQUEST_ID
            {
                key RH.REQUEST_ID        as CLAIM_ID,
                    RH.EMP_ID,
                    RH.ZEMP_MASTER.NAME  as EMP_NAME,
                    // Request cash advance is shown as the amount to receive
                    coalesce(
                        RH.CASH_ADVANCE, 0
                    )                    as FINAL_AMOUNT_TO_RECEIVE : Decimal(16, 2),
                    cast(
                        0 as Decimal(16, 2)
                    )                    as CASH_ADVANCE            : Decimal(16, 2)
            }
            where
                RH.STATUS = 'STAT05';

    @restrict: [{
        grant: 'READ',
        to   : 'Admin_System'
    }]
    entity ZEMP_POSTING_REPORT           as
            select from ECLAIM.ZCLAIM_ITEM as CI
            inner join ECLAIM.ZCLAIM_HEADER as CH
                on CH.CLAIM_ID = CI.CLAIM_ID
            {
                key CI.CLAIM_ID,
                key CI.CLAIM_SUB_ID,
                    CH.EMP_ID,
                    CH.ZEMP_MASTER.NAME  as EMP_NAME,
                    coalesce(
                        CI.AMOUNT, 0
                    )                    as AMOUNT         : Decimal(16, 2),
                    CI.COST_CENTER,
                    CI.GL_ACCOUNT,
                    CI.MATERIAL_CODE     as MATERIAL_GROUP,
                    CI.INTERNAL_ORDER,
                    coalesce(
                        CI.CHARGED_TO_CCC, false
                    )                    as CHARGED_TO_CCC : Boolean
            }
            where
                CH.STATUS_ID = 'STAT05'
        union all
            select from ECLAIM.ZREQUEST_ITEM as RI
            inner join ECLAIM.ZREQUEST_HEADER as RH
                on RH.REQUEST_ID = RI.REQUEST_ID
            {
                key RI.REQUEST_ID        as CLAIM_ID,
                key RI.REQUEST_SUB_ID    as CLAIM_SUB_ID,
                    RH.EMP_ID,
                    RH.ZEMP_MASTER.NAME  as EMP_NAME,
                    coalesce(
                        RI.EST_AMOUNT, 0
                    )                    as AMOUNT         : Decimal(16, 2),
                    RI.COST_CENTER,
                    RI.GL_ACCOUNT,
                    RI.MATERIAL_CODE     as MATERIAL_GROUP,
                    RI.INTERNAL_ORDER,
                    cast(
                        null as Boolean
                    )                    as CHARGED_TO_CCC : Boolean
            }
            where
                    RH.STATUS     = 'STAT05'
                and RI.SEND_TO_SF = true;

    entity ZEMP_COURSE_VALUE_HELP        as
        projection on ZTRAIN_COURSE_PART {
            key COURSE_ID,
                COURSE_DESC
        }
        group by
            COURSE_ID,
            COURSE_DESC;

    entity ZCOST_CENTER_VH               as
        projection on ZCOST_CENTER {
            COST_CENTER_ID,
            COST_CENTER_DESC
        };

    entity ZEMP_CC_BUDGET_DETAIL         as
        select from ECLAIM.ZCLAIM_HEADER as HEADER
        inner join ECLAIM.ZCLAIM_ITEM as ITEM
            on HEADER.CLAIM_ID = ITEM.CLAIM_ID
        left join ECLAIM.ZEMP_MASTER as EMP
            on HEADER.EMP_ID = EMP.EEID
        left join ECLAIM.ZSTATUS as STATUS
            on HEADER.STATUS_ID = STATUS.STATUS_ID
        left join ECLAIM.ZCLAIM_TYPE as CT
            on ITEM.CLAIM_TYPE_ID = CT.CLAIM_TYPE_ID
        left join ECLAIM.ZCLAIM_TYPE_ITEM as CTI
            on  ITEM.CLAIM_TYPE_ID      = CTI.CLAIM_TYPE_ID
            and ITEM.CLAIM_TYPE_ITEM_ID = CTI.CLAIM_TYPE_ITEM_ID
        {
            key HEADER.CLAIM_ID,
            key ITEM.CLAIM_SUB_ID,
                HEADER.EMP_ID,
                EMP.NAME,
                EMP.GRADE,
                EMP.DEP,
                EMP.POS,

                /* Cost Center logic */
                case
                    when HEADER.ALTERNATE_COST_CENTER is not null
                         and HEADER.ALTERNATE_COST_CENTER <> ''
                         then HEADER.ALTERNATE_COST_CENTER
                    else HEADER.COST_CENTER
                end                      as FUND_CENTER : String,

                /* Match with budget */
                ITEM.GL_ACCOUNT          as COMMITMENT_ITEM,
                ITEM.MATERIAL_CODE       as MATERIAL_GROUP,
                HEADER.PROJECT_CODE      as PROJECT_CODE,

                /* Claim info */
                HEADER.SUBMITTED_DATE,
                HEADER.PAYMENT_DATE,
                STATUS.STATUS_DESC       as STATUS_DESC,
                HEADER.PURPOSE,
                HEADER.TRIP_START_DATE,
                HEADER.TRIP_END_DATE,

                CT.CLAIM_TYPE_DESC       as CLAIM_TYPE_DESC,
                CTI.CLAIM_TYPE_ITEM_DESC as CLAIM_TYPE_ITEM_DESC,
                ITEM.AMOUNT
        }
        where
            HEADER.STATUS_ID in (
                'STAT02', 'STAT05', 'STAT06'
            );

    entity ZEMP_CC_BUDGET_REPORT         as
        projection on ECLAIM.ZBUDGET {

            key YEAR,
            key INTERNAL_ORDER,
            key FUND_CENTER,
            key COMMITMENT_ITEM,
            key MATERIAL_GROUP,
                PROJECT_CODE,
                ORIGINAL_BUDGET,
                CURRENT_BUDGET,
                VIREMENT_IN,
                VIREMENT_OUT,
                SUPPLEMENT,
                RETURN,

                COMMITMENT,
                ACTUAL,
                CONSUMED,
                BUDGET_BALANCE,
                _Detail : Association to many ZEMP_CC_BUDGET_DETAIL
                              on  $self.FUND_CENTER     = _Detail.FUND_CENTER
                              and $self.COMMITMENT_ITEM = _Detail.COMMITMENT_ITEM
                              and $self.MATERIAL_GROUP  = _Detail.MATERIAL_GROUP
                              and $self.PROJECT_CODE    = _Detail.PROJECT_CODE
        };

    action   updatePEDUEntitleAmount(sRecordId: String,
                                     sStatus: String)                                                    returns Response;

    type CentraLinkObject {
        sCentraLink : Boolean;
    }

    function getCentraLink()                                                                             returns CentraLinkObject;

    function checkGalakanEligible()                                                                      returns Boolean;

    function getCeramahEntitlement(fDuration: Decimal(5, 2))                                             returns Decimal(10, 2);

    type ClaimStatusAuto {
        sStatus : String;
    }

    function checkClaimHeaderStatusForAutoApproval(sClaimID: String)                                     returns ClaimStatusAuto;

    function getBantuanKebajikanKematianAmount(sDependentType: String)                                   returns Decimal(10, 2);

    type ReassignmentPayload {
        APPROVER_ID     : String;
        APPROVER_NAME   : String;
        ID              : String;
        LEVEL           : Integer;
        NEW_APPROVER_ID : String;
        STATUS          : String;
        REQUEST_DATE    : Date;
    }

    action   reassignApprover(payload: many ReassignmentPayload,
                              comment: String)                                                           returns Boolean;

    entity ZCONFIG_VARIABLE              as projection on ECLAIM.ZCONFIG_VARIABLE;

    @cds.autoexpose
    //this will be used by the New Approver popup. Need filtering more than the department
    entity ZEMP_APPROVER_LIST_VH         as
        select from ZEMP_MASTER as emp
        left join ZCONFIG_VARIABLE as cfg
            on  cfg.LOW_VALUE     = emp.GRADE
            and cfg.VARIABLE_NAME = 'PERSONAL_GRADE'
        {
            key emp.EEID        as EEID,
                emp.NAME        as NAME,
                emp.DEP         as DEP,
                emp.GRADE       as GRADE,
                cfg.SEQUENCE_NO as GRADE_SEQUENCE,
                cast(
                    upper(emp.NAME) as String
                )               as NAME_SEARCH
        };

    @cds.autoexpose
    //this will filter by department for GA
    entity ZEMP_APPROVER_LIST_DEP        as
        projection on ZEMP_MASTER {
            key EEID,
                NAME,
                DEP
        };

    entity ZEMP_PENDING_LIST             as

            select from ECLAIM.ZREQUEST_HEADER as request
            left join ZLATEST_LOG_DETAILS as Log
                on Log.RECORD_ID = request.REQUEST_ID
            {
                key request.REQUEST_ID          as ID,
                    request.EMP_ID,
                    request.CLAIM_TYPE_ID,
                    request.ZCLAIM_TYPE.CLAIM_TYPE_DESC,
                    request.ZSTATUS.STATUS_DESC as STATUS_DESC,
                    request.SUBMITTED_DATE,
                    request.ZEMP_MASTER.DEP,
                    request.CASH_ADVANCE        as CASH_ADVANCE_AMOUNT,

                    Log.MESSAGE
            }
            where
                request.ZSTATUS.STATUS_DESC = 'PENDING APPROVAL'
        union all
            select from ECLAIM.ZCLAIM_HEADER as claim
            left join ZLATEST_LOG_DETAILS as Log
                on Log.RECORD_ID = claim.CLAIM_ID
            {
                key claim.CLAIM_ID            as ID,
                    claim.EMP_ID,
                    claim.CLAIM_TYPE_ID,
                    claim.ZCLAIM_TYPE.CLAIM_TYPE_DESC,
                    claim.ZSTATUS.STATUS_DESC as STATUS_DESC,
                    claim.SUBMITTED_DATE,
                    claim.ZEMP_MASTER.DEP,
                    claim.CASH_ADVANCE_AMOUNT,
                    Log.MESSAGE
            }
            where
                claim.ZSTATUS.STATUS_DESC = 'PENDING APPROVAL';

    entity ZEMP_PENDING_LIST_APPROVER    as
            select from ECLAIM.ZAPPROVER_DETAILS_PREAPPROVAL as request
            left join ZEMP_MASTER as master
                on master.EEID = request.APPROVER_ID
            left join ZCONFIG_VARIABLE as cfg
                on  cfg.LOW_VALUE     = master.GRADE
                and cfg.VARIABLE_NAME = 'PERSONAL_GRADE'
            left join ZREQUEST_HEADER as header
                on header.REQUEST_ID = request.PREAPPROVAL_ID
            {
                key PREAPPROVAL_ID              as ID,
                key LEVEL,
                    request.STATUS,
                    request.ZSTATUS.STATUS_DESC as STATUS_DESC,
                    APPROVER_ID,
                    master.NAME                 as APPROVER_NAME,
                    cast(
                        '' as String
                    )                           as NEW_APPROVER_ID,
                    master.DEP                  as APPROVER_DEP,
                    master.GRADE                as APPROVER_GRADE,
                    cfg.SEQUENCE_NO             as GRADE_SEQUENCE,
                    header.REQUEST_DATE
            }
        union all
            select from ECLAIM.ZAPPROVER_DETAILS_CLAIMS as claim
            left join ZEMP_MASTER as master
                on master.EEID = claim.APPROVER_ID
            left join ZCONFIG_VARIABLE as cfg
                on  cfg.LOW_VALUE     = master.GRADE
                and cfg.VARIABLE_NAME = 'PERSONAL_GRADE'
            left join ZCLAIM_HEADER as header
                on header.CLAIM_ID = claim.CLAIM_ID
            {
                key claim.CLAIM_ID            as ID,
                key LEVEL,
                    STATUS,
                    claim.ZSTATUS.STATUS_DESC as STATUS_DESC,
                    APPROVER_ID,
                    master.NAME               as APPROVER_NAME,
                    cast(
                        '' as String
                    )                         as NEW_APPROVER_ID,
                    master.DEP                as APPROVER_DEP,
                    master.GRADE              as APPROVER_GRADE,
                    cfg.SEQUENCE_NO           as GRADE_SEQUENCE,
                    header.SUBMITTED_DATE     as REQUEST_DATE
            };

    entity ZEMP_APPROVER_VH              as
        projection on ZEMP_MASTER {
            EEID,
            NAME,
            EMAIL,
            ROLE,
            DEP
        };

    entity ZEMP_SUBSTITUTE_VH            as
        projection on ZEMP_MASTER {
            EEID,
            NAME,
            EMAIL,
            ROLE,
            DEP,
            GRADE
        };


    entity ZCORPORATE_CARD_ADVANCED      as projection on ECLAIM.ZCORPORATE_CARD_ADVANCED;

    entity ZCORPORATE_CARD               as projection on ECLAIM.ZCORPORATE_CARD;

    entity ZREQ_ITEM_CCC_PART            as projection on ECLAIM.ZREQ_ITEM_CCC_PART;

    action   updateSubstitutionValidTo(SUBSTITUTE_RULE_ID: String(10),
                                       USER_ID: String,
                                       SUBSTITUTE_ID: String,
                                       VALID_FROM: Date,
                                       OLD_VALID_TO: Date,
                                       NEW_VALID_TO: Date)                                               returns Boolean;

    action   checkSubstitutionOverlap(USER_ID: String,
                                      SUBSTITUTE_ID: String,
                                      VALID_FROM: Date,
                                      VALID_TO: Date,
                                      SUBSTITUTE_RULE_ID: String)                                        returns Boolean;


    entity ZINSURANCE_MEDICAL_PROVIDER   as projection on ECLAIM.ZINSURANCE_MEDICAL_PROVIDER;

    action getGLAccountByProjectCode(sProjectCode: String)                                             returns String;

    action   getPolicyInfo(dependentNationalId: String,
                           policyYear: String)                                                           returns {
        previous_policy_number : String;
        current_policy_number  : String;
        next_policy_number     : String;
    };

    function getMonthlyAdvanceAmount(sCardNo: String, sCardholderId: String) returns Decimal(16, 2);

    action getDependentNationalId(dependentNo : String)                                            returns String;

    entity ZEMP_APPROVED_PREAPPROVAL     as
        select from ECLAIM.ZREQUEST_HEADER as RequestHeader
        left join ECLAIM.ZCLAIM_HEADER as ClaimHeader
            on ClaimHeader.REQUEST_ID = RequestHeader.REQUEST_ID
        left join ECLAIM.ZEMP_MASTER as EmpMaster
            on EmpMaster.EEID = RequestHeader.EMP_ID
        left join ECLAIM.ZCLAIM_TYPE as ClaimType
            on ClaimType.CLAIM_TYPE_ID = RequestHeader.CLAIM_TYPE_ID
        {
            key RequestHeader.REQUEST_ID,
                RequestHeader.EMP_ID,
                RequestHeader.CLAIM_TYPE_ID,
                ClaimType.CLAIM_TYPE_DESC,
                ClaimHeader.CLAIM_ID,
                EmpMaster.NAME,
                EmpMaster.EMAIL,
                RequestHeader.LAST_APPROVED_DATE,
                RequestHeader.PAYMENT_DATE
        }

        where
                REQUEST_TYPE_ID             =  'RT0005'
            and RequestHeader.CLAIM_TYPE_ID =  'MEDICAL_ADVANCE'
            and CASH_ADVANCE                >  0
            and CLAIM_ID                    is null;

    function getMedicalReminderEmail()                                                                   returns array of reminders;

    entity ZCASH_ADVANCE_CATEGORY        as projection on ECLAIM.ZCASH_ADVANCE_CATEGORY;

    function getApprovalLogHistory(sRecordId: String)                                                    returns LargeString;

    entity ZPOSITION                     as projection on ECLAIM.ZPOSITION;

    entity ZDIVISION                     as projection on ECLAIM.ZDIVISION;


    entity ZLATEST_LOG                   as
        select from ECLAIM.ZLOG {
            key RECORD_ID,
            key max(TIMESTAMP) as LOG_TIMESTAMP : Timestamp
        }
        where
            MESSAGE_TYPE = 'A'
        group by
            RECORD_ID;

    entity ZLATEST_LOG_DETAILS           as
        select from ECLAIM.ZLOG as Log
        inner join ZLATEST_LOG as Latest
            on  Log.RECORD_ID = Latest.RECORD_ID
            and Log.TIMESTAMP = Latest.LOG_TIMESTAMP
        {
            key Log.RECORD_ID,
            key Log.TIMESTAMP,
                Log.MESSAGE,
                Log.MESSAGE_TYPE,
                Log.STATUS_CODE
        };
        
    entity ZEMP_CLAIM_POLICY_VALID as
        select from ECLAIM.ZCLAIM_ITEM as item
            inner join ECLAIM.ZCLAIM_HEADER as header
                on header.CLAIM_ID = item.CLAIM_ID
    {
        key item.CLAIM_SUB_ID,
            item.CLAIM_ID,
            header.STATUS_ID,
            POLICY_NUMBER,
            POLICY_YEAR,
            DEPENDENT_NATIONAL_ID
    }
    where header.STATUS_ID in ('STAT02', 'STAT05', 'STAT06');  

    action   deleteItemCascade(sReqId: String, sReqSubId: String)                                        returns Boolean;

    entity ZEMP_MEDICAL_ENT_HISTORY as projection on ECLAIM.ZEMP_MEDICAL_ENT_HISTORY;

    action   batchCreateBudgetIFAMSModern(budget: many ZBUDGET)                                          returns BudgetProcessResult;

    function getCorpoCardsForItem(sReqId: String, sCorpoCards: LargeString) returns LargeString;

    entity ZCLAIM_TYPE_ITEM_CHARGING_CC as
        select from ECLAIM.ZCLAIM_TYPE_ITEM as Item
            left join ECLAIM.ZCLAIM_TYPE as ClaimType
                on ClaimType.CLAIM_TYPE_ID = Item.CLAIM_TYPE_ID
            left join ECLAIM.ZCOST_CENTER as CostCenter
                on CostCenter.COST_CENTER_ID = Item.COST_CENTER
        {
        key Item.CLAIM_TYPE_ID,
            ClaimType.CLAIM_TYPE_DESC,

        key Item.CLAIM_TYPE_ITEM_ID,
            Item.CLAIM_TYPE_ITEM_DESC,

            Item.COST_CENTER as CHARGING_COST_CENTER,

            CostCenter.COST_CENTER_DESC as CHARGING_COST_CENTER_DESC
        };

       /**
        * Update default charging cost center maintained at ZCLAIM_TYPE_ITEM.COST_CENTER
        */
        action updateDefaultChargingCostCenter(
            claimTypeId        : String,
            claimTypeItemId    : String,
            chargingCostCenter : String(9)
        ) returns Boolean;

    action cancelRecord(sRecordId: String) returns Boolean;

    @odata.draft.enabled
    @cds.search: { JOB_CODE_ID, JOB_GROUP_ID, JOB_CODE_DESC }
    entity ZJOB_CODE_MAPPING as
        projection on ECLAIM.ZJOB_CODE_MAPPING {
            key JOB_CODE_ID,
            key JOB_GROUP_ID,
                JOB_CODE_DESC,
                @readonly
                ZJOB_GROUP.JOB_GROUP_DESC as JOB_GROUP_DESC
        };
    
    @readonly
    @cds.redirection.target: false
    entity ZJOB_GROUP_VH as
        projection on ECLAIM.ZJOB_GROUP {
            key JOB_GROUP_ID,
                JOB_GROUP_DESC
        }
        where ELIGIBILITY_USE = true;        // or: = 'Y' / = 'X'

    // =====================================================================
    //  srv/eclaim_srv.cds – Medical Report views
    //  Paste inside your existing eclaim_srv service block.
    //  Replaces every earlier ZMED_* report view (ZMED_REPORT is removed).
    //
    //  Pages
    //    ZMED_EMP_SUMMARY     – summary list (one row per employee + year)
    //    ZMED_ADV_TRACK       – detail tab "Medical Advance"
    //    ZMED_PAYCLAIM_TRACK  – detail tab "Pay & Claim"
    //
    //  Status rules
    //    Excluded from listing : STAT01 (draft), STAT07 (cancelled)
    //    Counts as claimed     : STAT02, STAT05, STAT06, STAT08
    //    Counts as approved    : STAT05, STAT06, STAT08
    //    Declaration "declared": STAT02, STAT05, STAT06, STAT08 (stops overdue clock)
    //    Refund settled        : declaration in STAT05 / STAT06
    //    Declared provider     : declaration in STAT02, STAT03, STAT05, STAT06, STAT08
    //
    //  TODO (revisit later)
    //    - STAT08 is counted as both claimed and approved.
    //    - Dependent age = whole years (rounded down) as of SUBMITTED_DATE.
    //
    //  ⚠ HANA only: string_agg, years_between, days_between (not SQLite).
    // =====================================================================


    // ---------------------------------------------------------------------
    //  1. Item-level helpers
    //     DEPENDENT is stored as a JSON string ("90401503") – quotes/brackets
    //     are stripped so it matches ZEMP_DEPENDENT.DEPENDENT_NO.
    // ---------------------------------------------------------------------

    /** Advance (MED_ADVANCE) items per request + dependent. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_REQ_DEP as
        select from ECLAIM.ZREQUEST_ITEM as ri
        left join ECLAIM.ZINSURANCE_MEDICAL_PROVIDER as p
            on p.INSURANCE_MEDICAL_PROVIDER_ID = ri.INSURANCE_MEDICAL_PROVIDER_ID
        {
            key cast(ri.REQUEST_ID as String) as REQUEST_ID,
            key cast(replace(replace(replace(ri.DEPENDENT, '"', ''), '[', ''), ']', '') as String) as DEPENDENT,
                max(ri.POLICY_YEAR) as POLICY_YEAR : String(4),
                // ID 4 = free text entered by the employee; otherwise the master description
                max(
                    case when ri.INSURANCE_MEDICAL_PROVIDER_ID = '4'
                        then ri.INSURANCE_MEDICAL_PROVIDER_NAME
                        else p.INSURANCE_MEDICAL_PROVIDER_DESC
                    end
                ) as PROVIDER_NAME : String,
                cast(sum(coalesce(ri.EST_AMOUNT, 0)) as Decimal(16, 2)) as ADVANCE_AMOUNT
        }
        where ri.CLAIM_TYPE_ITEM_ID = 'MED_ADVANCE'
        group by ri.REQUEST_ID, ri.DEPENDENT;

    /** Claim items (excluding CASH_REPAY) per claim + dependent. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_CLM_DEP as
        select from ECLAIM.ZCLAIM_ITEM as ci
        left join ECLAIM.ZINSURANCE_MEDICAL_PROVIDER as p
            on p.INSURANCE_MEDICAL_PROVIDER_ID = ci.INSURANCE_MEDICAL_PROVIDER_ID
        {
            key cast(ci.CLAIM_ID as String) as CLAIM_ID,
            key cast(replace(replace(replace(ci.DEPENDENT, '"', ''), '[', ''), ']', '') as String) as DEPENDENT,
                max(ci.POLICY_YEAR) as POLICY_YEAR : String(4),
                max(
                    case when ci.INSURANCE_MEDICAL_PROVIDER_ID = '4'
                        then ci.INSURANCE_MEDICAL_PROVIDER_NAME
                        else p.INSURANCE_MEDICAL_PROVIDER_DESC
                    end
                ) as PROVIDER_NAME : String,
                cast(sum(coalesce(ci.AMOUNT, 0)) as Decimal(16, 2)) as CLAIM_AMOUNT
        }
        where coalesce(ci.CLAIM_TYPE_ITEM_ID, '') <> 'CASH_REPAY'
        group by ci.CLAIM_ID, ci.DEPENDENT;

    /** CASH_REPAY items per claim (no dependent). */
    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_CLM_REPAY as
        select from ECLAIM.ZCLAIM_ITEM as ci {
            key ci.CLAIM_ID,
                max(ci.POLICY_YEAR)                                 as POLICY_YEAR : String(4),
                cast(sum(coalesce(ci.AMOUNT, 0)) as Decimal(16, 2)) as REPAY_AMOUNT
        }
        where ci.CLAIM_TYPE_ITEM_ID = 'CASH_REPAY'
        group by ci.CLAIM_ID;

    /** Advance amount per request. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_REQ_AMT as
        select from ZMED_RPT_REQ_DEP {
            key REQUEST_ID,
                max(POLICY_YEAR)                            as POLICY_YEAR : String(4),
                cast(sum(ADVANCE_AMOUNT) as Decimal(16, 2)) as ADVANCE_AMOUNT
        }
        group by REQUEST_ID;

    /** Claimed / declared amount (excluding CASH_REPAY) per claim. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_CLM_AMT as
        select from ZMED_RPT_CLM_DEP {
            key CLAIM_ID,
                max(POLICY_YEAR)                          as POLICY_YEAR : String(4),
                cast(sum(CLAIM_AMOUNT) as Decimal(16, 2)) as CLAIM_AMOUNT
        }
        group by CLAIM_ID;


    // ---------------------------------------------------------------------
    //  2. Chosen declaration per advance
    //     Ignores STAT01 / STAT07. Latest non-rejected by SUBMITTED_DATE;
    //     if all are rejected, the latest rejected one.
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_CLAIM_RANKED as
        select from ECLAIM.ZCLAIM_HEADER as c {
            key c.CLAIM_ID,
                c.REQUEST_ID,
                row_number() over (
                    partition by c.REQUEST_ID
                    order by case when c.STATUS_ID = 'STAT04' then 1 else 0 end,
                            c.SUBMITTED_DATE desc,
                            c.CLAIM_ID desc
                ) as RN : Integer
        }
        where c.CLAIM_TYPE_ID = 'MEDICAL_ADVANCE'
        and c.REQUEST_ID    is not null
        and c.STATUS_ID not in ('STAT01', 'STAT07');

    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_CLAIM_WIN as
        select from ZMED_ADV_CLAIM_RANKED { key CLAIM_ID, REQUEST_ID }
        where RN = 1;


    // ---------------------------------------------------------------------
    //  3. Line-level rows (used for the balance check and dependent text)
    //     A1 = advance + chosen declaration, per dependent
    //     A2 = advance with no declaration yet, per dependent
    //     A3 = cash refund row
    //     B  = MEDICAL pay & claim, per dependent
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_LINES as
        // ---------- A1 ----------
        select from ZMED_ADV_CLAIM_WIN as w
        inner join ECLAIM.ZREQUEST_HEADER as rh on rh.REQUEST_ID = w.REQUEST_ID
        inner join ECLAIM.ZCLAIM_HEADER   as ch on ch.CLAIM_ID   = w.CLAIM_ID
        inner join ZMED_RPT_CLM_DEP       as cd on cd.CLAIM_ID   = ch.CLAIM_ID
        left join  ZMED_RPT_REQ_DEP       as rd
            on  rd.REQUEST_ID              = rh.REQUEST_ID
            and coalesce(rd.DEPENDENT, '') = coalesce(cd.DEPENDENT, '')
        {
            key cast('A1|' || ch.CLAIM_ID || '|' || coalesce(cd.DEPENDENT, '') as String(255)) as ROW_KEY,
                ch.EMP_ID                                              as EEID,
                cast(ch.CLAIM_ID   as String)                          as CLAIM_ID,
                cast(rh.REQUEST_ID as String)                          as REQUEST_ID,
                cast(cd.DEPENDENT  as String)                          as DEPENDENT,
                cast('Medical Insurance Declaration' as String(60))    as CLAIM_METHOD,
                cast(cd.POLICY_YEAR   as String(4))                    as POLICY_YEAR,
                cast(cd.PROVIDER_NAME as String)                       as PROVIDER_NAME,
                cast(rd.ADVANCE_AMOUNT as Decimal(16, 2))              as ADVANCE_AMOUNT,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then cd.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_CLAIMED,
                cast(null as Decimal(16, 2))                           as CASH_REFUND_AMOUNT,
                cast(case when ch.STATUS_ID in ('STAT05','STAT06','STAT08')
                        then cd.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_APPROVED,
                // still pending while the declaration does not count as usage (STAT03 / STAT04)
                cast(case when ch.STATUS_ID not in ('STAT02','STAT05','STAT06','STAT08')
                        and rh.STATUS in ('STAT02','STAT05','STAT06','STAT08')
                        and rh.SUBMITTED_DATE is not null
                        then coalesce(rd.ADVANCE_AMOUNT, 0) else 0 end as Decimal(16, 2)) as PENDING_ADV_AMOUNT,
                cast(ch.STATUS_ID as String)                           as STATUS_ID,
                ch.PAYMENT_DATE                                        as PAYMENT_DATE,
                ch.SUBMITTED_DATE                                      as SUBMITTED_DATE,
                rh.SUBMITTED_DATE                                      as REQ_SUBMITTED_DATE
        }
        where rh.STATUS not in ('STAT01', 'STAT07')

        // ---------- A2 ----------
        union all
        select from ECLAIM.ZREQUEST_HEADER as rh
        inner join ZMED_RPT_REQ_DEP   as rd on rd.REQUEST_ID = rh.REQUEST_ID
        left join  ZMED_ADV_CLAIM_WIN as w  on w.REQUEST_ID  = rh.REQUEST_ID
        {
            key cast('A2|' || rh.REQUEST_ID || '|' || coalesce(rd.DEPENDENT, '') as String(255)) as ROW_KEY,
                rh.EMP_ID                                              as EEID,
                cast(null as String)                                   as CLAIM_ID,
                cast(rh.REQUEST_ID as String)                          as REQUEST_ID,
                cast(rd.DEPENDENT  as String)                          as DEPENDENT,
                cast('Medical Insurance Advance' as String(60))        as CLAIM_METHOD,
                cast(rd.POLICY_YEAR   as String(4))                    as POLICY_YEAR,
                cast(rd.PROVIDER_NAME as String)                       as PROVIDER_NAME,
                cast(rd.ADVANCE_AMOUNT as Decimal(16, 2))              as ADVANCE_AMOUNT,
                cast(null as Decimal(16, 2))                           as AMOUNT_CLAIMED,
                cast(null as Decimal(16, 2))                           as CASH_REFUND_AMOUNT,
                cast(null as Decimal(16, 2))                           as AMOUNT_APPROVED,
                cast(case when rh.STATUS in ('STAT02','STAT05','STAT06','STAT08')
                        and rh.SUBMITTED_DATE is not null
                        then rd.ADVANCE_AMOUNT else 0 end as Decimal(16, 2)) as PENDING_ADV_AMOUNT,
                cast(rh.STATUS as String)                              as STATUS_ID,
                rh.PAYMENT_DATE                                        as PAYMENT_DATE,
                rh.SUBMITTED_DATE                                      as SUBMITTED_DATE,
                rh.SUBMITTED_DATE                                      as REQ_SUBMITTED_DATE
        }
        where rh.CLAIM_TYPE_ID = 'MEDICAL_ADVANCE'
        and rh.STATUS not in ('STAT01', 'STAT07')
        and w.CLAIM_ID is null

        // ---------- A3 ----------
        union all
        select from ZMED_ADV_CLAIM_WIN as w
        inner join ECLAIM.ZREQUEST_HEADER as rh on rh.REQUEST_ID = w.REQUEST_ID
        inner join ECLAIM.ZCLAIM_HEADER   as ch on ch.CLAIM_ID   = w.CLAIM_ID
        inner join ZMED_RPT_CLM_REPAY     as cr on cr.CLAIM_ID   = ch.CLAIM_ID
        {
            key cast('A3|' || ch.CLAIM_ID as String(255))              as ROW_KEY,
                ch.EMP_ID                                              as EEID,
                cast(ch.CLAIM_ID   as String)                          as CLAIM_ID,
                cast(rh.REQUEST_ID as String)                          as REQUEST_ID,
                cast(null as String)                                   as DEPENDENT,
                cast('Cash Refund' as String(60))                      as CLAIM_METHOD,
                cast(cr.POLICY_YEAR as String(4))                      as POLICY_YEAR,
                cast(null as String)                                   as PROVIDER_NAME,
                cast(null as Decimal(16, 2))                           as ADVANCE_AMOUNT,
                cast(null as Decimal(16, 2))                           as AMOUNT_CLAIMED,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then cr.REPAY_AMOUNT end as Decimal(16, 2))  as CASH_REFUND_AMOUNT,
                cast(null as Decimal(16, 2))                           as AMOUNT_APPROVED,
                cast(0 as Decimal(16, 2))                              as PENDING_ADV_AMOUNT,
                cast(ch.STATUS_ID as String)                           as STATUS_ID,
                ch.PAYMENT_DATE                                        as PAYMENT_DATE,
                ch.SUBMITTED_DATE                                      as SUBMITTED_DATE,
                rh.SUBMITTED_DATE                                      as REQ_SUBMITTED_DATE
        }
        where rh.STATUS not in ('STAT01', 'STAT07')

        // ---------- B ----------
        union all
        select from ECLAIM.ZCLAIM_HEADER as ch
        inner join ZMED_RPT_CLM_DEP as cd on cd.CLAIM_ID = ch.CLAIM_ID
        {
            key cast('B|' || ch.CLAIM_ID || '|' || coalesce(cd.DEPENDENT, '') as String(255)) as ROW_KEY,
                ch.EMP_ID                                              as EEID,
                cast(ch.CLAIM_ID as String)                            as CLAIM_ID,
                cast(null as String)                                   as REQUEST_ID,
                cast(cd.DEPENDENT as String)                           as DEPENDENT,
                cast('Medical Pay and Claim' as String(60))            as CLAIM_METHOD,
                cast(cd.POLICY_YEAR   as String(4))                    as POLICY_YEAR,
                cast(cd.PROVIDER_NAME as String)                       as PROVIDER_NAME,
                cast(null as Decimal(16, 2))                           as ADVANCE_AMOUNT,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then cd.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_CLAIMED,
                cast(null as Decimal(16, 2))                           as CASH_REFUND_AMOUNT,
                cast(case when ch.STATUS_ID in ('STAT05','STAT06','STAT08')
                        then cd.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_APPROVED,
                cast(0 as Decimal(16, 2))                              as PENDING_ADV_AMOUNT,
                cast(ch.STATUS_ID as String)                           as STATUS_ID,
                ch.PAYMENT_DATE                                        as PAYMENT_DATE,
                ch.SUBMITTED_DATE                                      as SUBMITTED_DATE,
                ch.SUBMITTED_DATE                                      as REQ_SUBMITTED_DATE
        }
        where ch.CLAIM_TYPE_ID = 'MEDICAL'
        and ch.STATUS_ID not in ('STAT01', 'STAT07');


    // ---------------------------------------------------------------------
    //  4. Balance check – usage rebuilt from the report lines
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_USAGE_LINES as
        select from ZMED_RPT_LINES as l {
            key cast('C|' || l.ROW_KEY as String(260))                           as UKEY,
                l.EEID,
                cast(year(add_seconds(l.SUBMITTED_DATE, 28800)) as Integer)      as ENTITLEMENT_YEAR,
                cast(coalesce(l.AMOUNT_CLAIMED, 0) as Decimal(16, 2))            as CLAIMED,
                cast(0 as Decimal(16, 2))                                        as PENDING
        }
        union all
        select from ZMED_RPT_LINES as l {
            key cast('P|' || l.ROW_KEY as String(260))                           as UKEY,
                l.EEID,
                cast(year(add_seconds(l.REQ_SUBMITTED_DATE, 28800)) as Integer)  as ENTITLEMENT_YEAR,
                cast(0 as Decimal(16, 2))                                        as CLAIMED,
                l.PENDING_ADV_AMOUNT                                             as PENDING
        }
        where l.PENDING_ADV_AMOUNT > 0;

    @readonly
    @cds.redirection.target: false
    entity ZMED_RPT_USAGE as
        select from ZMED_RPT_USAGE_LINES as u {
            key u.EEID,
            key u.ENTITLEMENT_YEAR,
                cast(sum(u.CLAIMED) as Decimal(16, 2)) as RPT_CLAIMED,
                cast(sum(u.PENDING) as Decimal(16, 2)) as RPT_PENDING
        }
        group by u.EEID, u.ENTITLEMENT_YEAR;


    // ---------------------------------------------------------------------
    //  5. Dependents text – "Name (Relationship, Age)"; "Self" if none
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_DEP_LABEL_LINES as
        select from ZMED_RPT_LINES as l
        left join ECLAIM.ZEMP_DEPENDENT as d
            on  d.EMP_ID       = l.EEID
            and d.DEPENDENT_NO = l.DEPENDENT
        left join ECLAIM.ZEMP_RELATIONSHIP as rel
            on rel.RELATIONSHIP_TYPE_ID = d.RELATIONSHIP
        {
            key l.ROW_KEY,
                l.REQUEST_ID,
                l.CLAIM_ID,
                cast(case
                    when l.DEPENDENT is null or l.DEPENDENT = '' then 'Self'
                    when d.LEGAL_NAME is null then 'Unknown (' || l.DEPENDENT || ')'
                    else d.LEGAL_NAME
                        || ' (' || coalesce(rel.RELATIONSHIP_TYPE_DESC, '-')
                        || ', ' || coalesce(cast(years_between(d.DOB, l.SUBMITTED_DATE) as String), '-')
                        || ')'
                end as String(200)) as DEP_LABEL
        }
        where l.CLAIM_METHOD <> 'Cash Refund';

    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_DEP_TXT as
        select from ZMED_DEP_LABEL_LINES {
            key REQUEST_ID,
                cast(string_agg(DEP_LABEL, '; ') as String(1000)) as DEPENDENTS
        }
        where REQUEST_ID is not null
        group by REQUEST_ID;

    @readonly
    @cds.redirection.target: false
    entity ZMED_CLM_DEP_TXT as
        select from ZMED_DEP_LABEL_LINES {
            key CLAIM_ID,
                cast(string_agg(DEP_LABEL, '; ') as String(1000)) as DEPENDENTS
        }
        where REQUEST_ID is null
        group by CLAIM_ID;


    // ---------------------------------------------------------------------
    //  6. Provider text – distinct providers joined with "; "
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_REQ_PROV_LINES as
        select from ZMED_RPT_REQ_DEP {
            key REQUEST_ID,
            key cast(coalesce(PROVIDER_NAME, '') as String) as PROVIDER_NAME
        }
        group by REQUEST_ID, PROVIDER_NAME;

    @readonly
    @cds.redirection.target: false
    entity ZMED_REQ_PROV_TXT as
        select from ZMED_REQ_PROV_LINES {
            key REQUEST_ID,
                cast(string_agg(PROVIDER_NAME, '; ') as String(500)) as PROVIDERS
        }
        where PROVIDER_NAME <> ''
        group by REQUEST_ID;

    @readonly
    @cds.redirection.target: false
    entity ZMED_CLM_PROV_LINES as
        select from ZMED_RPT_CLM_DEP {
            key CLAIM_ID,
            key cast(coalesce(PROVIDER_NAME, '') as String) as PROVIDER_NAME
        }
        group by CLAIM_ID, PROVIDER_NAME;

    @readonly
    @cds.redirection.target: false
    entity ZMED_CLM_PROV_TXT as
        select from ZMED_CLM_PROV_LINES {
            key CLAIM_ID,
                cast(string_agg(PROVIDER_NAME, '; ') as String(500)) as PROVIDERS
        }
        where PROVIDER_NAME <> ''
        group by CLAIM_ID;


    // ---------------------------------------------------------------------
    //  7. Advance tracking (tab "Medical Advance")
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_BASE as
        select from ECLAIM.ZREQUEST_HEADER as rh
        inner join ZMED_ADV_REQ_AMT        as ra on ra.REQUEST_ID = rh.REQUEST_ID
        left join  ZMED_ADV_CLAIM_WIN      as w  on w.REQUEST_ID  = rh.REQUEST_ID
        left join  ECLAIM.ZCLAIM_HEADER    as ch on ch.CLAIM_ID   = w.CLAIM_ID
        left join  ZMED_CLM_AMT            as ca on ca.CLAIM_ID   = ch.CLAIM_ID
        left join  ZMED_RPT_CLM_REPAY      as cr on cr.CLAIM_ID   = ch.CLAIM_ID
        left join  ECLAIM.ZSTATUS          as rs on rs.STATUS_ID  = rh.STATUS
        left join  ECLAIM.ZSTATUS          as cs on cs.STATUS_ID  = ch.STATUS_ID
        {
            key rh.REQUEST_ID,
                rh.EMP_ID                                              as EEID,
                cast(year(add_seconds(
                    case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then ch.SUBMITTED_DATE else rh.SUBMITTED_DATE end,
                    28800)) as Integer)                                as ENTITLEMENT_YEAR,
                cast(ch.CLAIM_ID as String)                            as CLAIM_ID,
                cast(coalesce(ca.POLICY_YEAR, ra.POLICY_YEAR) as String(4)) as POLICY_YEAR,
                ra.ADVANCE_AMOUNT,
                ca.CLAIM_AMOUNT                                        as DECLARED_AMOUNT,
                cr.REPAY_AMOUNT,
                rh.PAYMENT_DATE                                        as ADVANCE_PAYMENT_DATE,
                rh.STATUS                                              as REQUEST_STATUS_ID,
                rs.STATUS_DESC                                         as REQUEST_STATUS,
                ch.STATUS_ID                                           as CLAIM_STATUS_ID,
                cs.STATUS_DESC                                         as CLAIM_STATUS,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then 1 else 0 end as Integer)                as IS_DECLARED,
                cast(case when ch.STATUS_ID in ('STAT05','STAT06')
                        then 1 else 0 end as Integer)                as IS_CLAIM_APPROVED,
                cast(case when rh.STATUS = 'STAT08' or ch.STATUS_ID = 'STAT08'
                        then 1 else 0 end as Integer)                as IS_MIGRATED,
                cast(case when rh.PAYMENT_DATE is not null
                        then days_between(rh.PAYMENT_DATE,
                                cast(add_seconds(current_timestamp, 28800) as Date))
                    end as Integer)                                   as DAYS_SINCE_PAYMENT,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then ch.SUBMITTED_DATE else rh.SUBMITTED_DATE end
                    as Timestamp)                                     as AGE_REF_DATE,
        }
        where rh.CLAIM_TYPE_ID = 'MEDICAL_ADVANCE'
        and rh.STATUS not in ('STAT01', 'STAT07');

    /** One row per advance – stage, refund and flags. Feeds the tab rows and the summary. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_HDR as
        select from ZMED_ADV_BASE as b {
            key b.REQUEST_ID,
                b.EEID,
                b.ENTITLEMENT_YEAR,
                b.CLAIM_ID,
                b.POLICY_YEAR,
                b.ADVANCE_AMOUNT,
                b.DECLARED_AMOUNT,
                b.ADVANCE_PAYMENT_DATE,
                b.AGE_REF_DATE,
                b.IS_DECLARED,
                b.IS_MIGRATED,
                cast(case when b.IS_DECLARED = 0 then b.DAYS_SINCE_PAYMENT end as Integer) as DAYS_SINCE_PAYMENT,
                b.REQUEST_STATUS,
                b.CLAIM_STATUS_ID,
                b.CLAIM_STATUS,
                cast(case when b.IS_DECLARED = 1
                        and coalesce(b.DECLARED_AMOUNT, 0) < b.ADVANCE_AMOUNT
                        then b.ADVANCE_AMOUNT - coalesce(b.DECLARED_AMOUNT, 0)
                        else 0 end as Decimal(16, 2))                as REFUND_DUE,
                b.REPAY_AMOUNT                                         as REFUND_AMOUNT,

                cast(case
                    when b.IS_DECLARED = 0 and coalesce(b.DAYS_SINCE_PAYMENT, 0) >= 30 then 'Overdue Declaration'
                    when b.IS_DECLARED = 0                                               then 'Advance Requested'
                    when coalesce(b.DECLARED_AMOUNT, 0) >= b.ADVANCE_AMOUNT              then 'Declared'
                    when b.IS_CLAIM_APPROVED = 1                                         then 'Refund Settled'
                    else 'Refund Pending'
                end as String(30))                                     as STAGE,
                cast(case
                    when b.IS_DECLARED = 0 and coalesce(b.DAYS_SINCE_PAYMENT, 0) >= 30 then 1
                    when b.IS_DECLARED = 0                                               then 0
                    when coalesce(b.DECLARED_AMOUNT, 0) >= b.ADVANCE_AMOUNT              then 3
                    when b.IS_CLAIM_APPROVED = 1                                         then 3
                    else 2
                end as Integer)                                        as STAGE_CRIT,

                cast(case when b.IS_DECLARED = 0 then 1 else 0 end as Integer) as IS_OUTSTANDING,
                cast(case when b.IS_DECLARED = 0
                        and coalesce(b.DAYS_SINCE_PAYMENT, 0) >= 30
                        then 1 else 0 end as Integer)                as IS_OVERDUE,

                cast(case when b.IS_DECLARED = 1
                        and coalesce(b.DECLARED_AMOUNT, 0) < b.ADVANCE_AMOUNT
                        and coalesce(b.REPAY_AMOUNT, 0)
                            <> b.ADVANCE_AMOUNT - coalesce(b.DECLARED_AMOUNT, 0)
                        then 1 else 0 end as Integer)                as REFUND_MISMATCH,

                cast(case when b.IS_MIGRATED = 1
                        and b.IS_DECLARED = 1
                        and coalesce(b.DECLARED_AMOUNT, 0) < b.ADVANCE_AMOUNT
                        and ( b.IS_CLAIM_APPROVED = 0
                                or coalesce(b.REPAY_AMOUNT, 0)
                                    <> b.ADVANCE_AMOUNT - coalesce(b.DECLARED_AMOUNT, 0) )
                        then 1 else 0 end as Integer)                as MIGRATED_ISSUE
        };

    /** Every dependent on an advance: from the advance items plus the chosen declaration's items. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_DEP_KEYS as
        select from ZMED_RPT_REQ_DEP as rd {
            key cast(rd.REQUEST_ID || '|' || coalesce(rd.DEPENDENT, '') as String(255)) as DKEY,
                cast(rd.REQUEST_ID as String) as REQUEST_ID,
                cast(rd.DEPENDENT  as String) as DEPENDENT
        }
        union
        select from ZMED_ADV_HDR as h
        inner join ZMED_RPT_CLM_DEP as cd on cd.CLAIM_ID = h.CLAIM_ID
        {
            key cast(h.REQUEST_ID || '|' || coalesce(cd.DEPENDENT, '') as String(255)) as DKEY,
                cast(h.REQUEST_ID as String) as REQUEST_ID,
                cast(cd.DEPENDENT as String) as DEPENDENT
        };

    /**
    * Medical Advance tab – one row per dependent + one Cash Refund row.
    * Dependent rows: declaration stage only (Advance Requested / Overdue / Declared).
    * Refund row: shown when a refund is due OR a CASH_REPAY was entered.
    */
    @readonly
    @cds.redirection.target: false
    entity ZMED_ADV_TRACK as
        // ---------- Dependent rows ----------
        select from ZMED_ADV_HDR as h
        inner join ZMED_ADV_DEP_KEYS as k
            on k.REQUEST_ID = h.REQUEST_ID
        left join ZMED_RPT_REQ_DEP as rd
            on  rd.REQUEST_ID              = k.REQUEST_ID
            and coalesce(rd.DEPENDENT, '') = coalesce(k.DEPENDENT, '')
        left join ZMED_RPT_CLM_DEP as cd
            on  cd.CLAIM_ID                = h.CLAIM_ID
            and coalesce(cd.DEPENDENT, '') = coalesce(k.DEPENDENT, '')
        left join ECLAIM.ZEMP_DEPENDENT as d
            on  d.EMP_ID       = h.EEID
            and d.DEPENDENT_NO = k.DEPENDENT
        left join ECLAIM.ZEMP_RELATIONSHIP as rel
            on rel.RELATIONSHIP_TYPE_ID = d.RELATIONSHIP
        {
            key cast('D|' || k.DKEY as String(255))                      as ROW_KEY,
                cast(h.REQUEST_ID as String)                             as REQUEST_ID,
                h.EEID,
                h.ENTITLEMENT_YEAR,
                cast(h.CLAIM_ID as String)                               as CLAIM_ID,
                cast(1 as Integer)                                       as LINE_SEQ,
                cast('Dependent' as String(20))                          as LINE_TYPE,
                cast(case
                    when k.DEPENDENT is null or k.DEPENDENT = '' then 'Self'
                    when d.LEGAL_NAME is null then 'Unknown (' || k.DEPENDENT || ')'
                    else d.LEGAL_NAME
                        || ' (' || coalesce(rel.RELATIONSHIP_TYPE_DESC, '-')
                        || ', ' || coalesce(cast(years_between(d.DOB, h.AGE_REF_DATE) as String), '-')
                        || ')'
                end as String(200))                                      as DEPENDENT_NAME,
                cast(coalesce(cd.POLICY_YEAR, rd.POLICY_YEAR, h.POLICY_YEAR) as String(4)) as POLICY_YEAR,
                cast(coalesce(rd.PROVIDER_NAME, '-') as String(500))     as ADVANCE_PROVIDER,
                cast(case when h.CLAIM_STATUS_ID in ('STAT02','STAT03','STAT05','STAT06','STAT08')
                        then coalesce(cd.PROVIDER_NAME, '-') else '-' end as String(500)) as DECLARED_PROVIDER,
                cast(coalesce(cast(rd.ADVANCE_AMOUNT as String), '-') as String(30)) as ADVANCE_AMOUNT,
                cast(coalesce(cast(cd.CLAIM_AMOUNT   as String), '-') as String(30)) as DECLARED_AMOUNT,
                cast(case when rd.ADVANCE_AMOUNT is not null and cd.CLAIM_AMOUNT is not null
                        then cast(cast(cd.CLAIM_AMOUNT - rd.ADVANCE_AMOUNT as Decimal(16, 2)) as String)
                        else '-' end as String(30))                    as VARIANCE,
                cast('-' as String(30))                                  as REFUND_DUE,
                cast('-' as String(30))                                  as REFUND_AMOUNT,
                cast('-' as String(20))                                  as REFUND_CHECK,
                cast(0 as Integer)                                       as REFUND_CRIT,
                // ---- Dependent mismatch between advance and declaration ----
                cast(case
                    when h.IS_DECLARED = 0                             then '-'
                    when rd.REQUEST_ID is null                         then 'Not in Advance'
                    when cd.CLAIM_ID   is null                         then 'Not Declared'
                    else 'OK'
                end as String(20))                                       as DEP_CHECK,
                cast(case
                    when h.IS_DECLARED = 1 and (rd.REQUEST_ID is null or cd.CLAIM_ID is null) then 2
                    else 0
                end as Integer)                                          as DEP_CRIT,
                h.ADVANCE_PAYMENT_DATE,
                cast(coalesce(cast(h.DAYS_SINCE_PAYMENT as String), '-') as String(10)) as DAYS_SINCE_PAYMENT,
                cast(h.REQUEST_STATUS as String)                         as REQUEST_STATUS,
                cast(h.CLAIM_STATUS as String)                           as CLAIM_STATUS,
                cast(case when h.IS_DECLARED = 1 then 'Declared' else h.STAGE end as String(30)) as STAGE,
                cast(case when h.IS_DECLARED = 1 then 3 else h.STAGE_CRIT end as Integer)       as STAGE_CRIT,
                cast(case when h.IS_MIGRATED = 1 then 'Migrated' else '-' end as String(20))    as MIGRATED_CHECK,
                cast(0 as Integer)                                       as MIGRATED_CRIT
        }

        // ---------- Cash Refund row ----------
        union all
        select from ZMED_ADV_HDR as h {
            key cast('R|' || h.REQUEST_ID as String(255))              as ROW_KEY,
                cast(h.REQUEST_ID as String)                           as REQUEST_ID,
                h.EEID,
                h.ENTITLEMENT_YEAR,
                cast(h.CLAIM_ID as String)                             as CLAIM_ID,
                cast(2 as Integer)                                     as LINE_SEQ,
                cast('Cash Refund' as String(20))                      as LINE_TYPE,
                cast('-' as String(200))                                 as DEPENDENT_NAME,
                cast(h.POLICY_YEAR as String(4))                         as POLICY_YEAR,
                cast('-' as String(500))                                 as ADVANCE_PROVIDER,
                cast('-' as String(500))                                 as DECLARED_PROVIDER,
                cast('-' as String(30))                                  as ADVANCE_AMOUNT,
                cast('-' as String(30))                                  as DECLARED_AMOUNT,
                cast('-' as String(30))                                  as VARIANCE,
                cast(cast(h.REFUND_DUE as Decimal(16, 2)) as String(30)) as REFUND_DUE,
                cast(coalesce(cast(h.REFUND_AMOUNT as String), '-') as String(30)) as REFUND_AMOUNT,
                cast(case when h.REFUND_MISMATCH = 1 then 'Refund ≠ Due'
                        when h.REFUND_DUE = 0 and h.REFUND_AMOUNT is not null then 'Not Required'
                        else '-' end as String(20))                    as REFUND_CHECK,
                cast(case when h.REFUND_MISMATCH = 1
                            or (h.REFUND_DUE = 0 and h.REFUND_AMOUNT is not null)
                        then 2 else 0 end as Integer)                as REFUND_CRIT,
                cast('-' as String(20))                                  as DEP_CHECK,
                cast(0 as Integer)                                       as DEP_CRIT,
                h.ADVANCE_PAYMENT_DATE,
                cast(coalesce(cast(h.DAYS_SINCE_PAYMENT as String), '-') as String(10)) as DAYS_SINCE_PAYMENT,
                cast(h.REQUEST_STATUS as String)                       as REQUEST_STATUS,
                cast(h.CLAIM_STATUS as String)                         as CLAIM_STATUS,
                cast(case when h.IS_DECLARED = 0 or h.REFUND_DUE > 0 then h.STAGE
                        else 'Refund Not Required' end as String(30)) as STAGE,
                cast(case when h.IS_DECLARED = 0 or h.REFUND_DUE > 0 then h.STAGE_CRIT
                        else 2 end as Integer)                       as STAGE_CRIT,
                cast(case when h.IS_MIGRATED = 0 then '-'
                        when h.MIGRATED_ISSUE = 1 then 'Migrated – Review'
                        else 'Migrated' end as String(20))             as MIGRATED_CHECK,
                cast(case when h.MIGRATED_ISSUE = 1 then 2 else 0 end as Integer) as MIGRATED_CRIT
        }
        where h.REFUND_DUE > 0
        or h.REFUND_AMOUNT is not null;


    // ---------------------------------------------------------------------
    //  8. Pay & Claim tracking (tab "Pay & Claim")
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_PAYCLAIM_HDR as
        select from ECLAIM.ZCLAIM_HEADER as ch
        inner join ZMED_CLM_AMT      as ca on ca.CLAIM_ID  = ch.CLAIM_ID
        left join  ECLAIM.ZSTATUS    as s  on s.STATUS_ID  = ch.STATUS_ID
        {
            key ch.CLAIM_ID,
                ch.EMP_ID                                              as EEID,
                cast(year(add_seconds(ch.SUBMITTED_DATE, 28800)) as Integer) as ENTITLEMENT_YEAR,
                ca.POLICY_YEAR,
                cast(case when ch.STATUS_ID in ('STAT02','STAT05','STAT06','STAT08')
                        then ca.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_CLAIMED,
                cast(case when ch.STATUS_ID in ('STAT05','STAT06','STAT08')
                        then ca.CLAIM_AMOUNT end as Decimal(16, 2))  as AMOUNT_APPROVED,
                ch.STATUS_ID,
                s.STATUS_DESC                                          as STATUS,
                cast(case when ch.STATUS_ID in ('STAT05','STAT06') then 3
                        when ch.STATUS_ID = 'STAT04'             then 1
                        when ch.STATUS_ID in ('STAT02','STAT03') then 2
                        else 0 end as Integer)                       as STATUS_CRIT,
                ch.PAYMENT_DATE,
                ch.SUBMITTED_DATE,

                // ---- Migrated data (STAT08) ----
                cast(case when ch.STATUS_ID = 'STAT08' then 1 else 0 end as Integer) as IS_MIGRATED,
                cast(case when ch.STATUS_ID = 'STAT08'
                        and ca.CLAIM_AMOUNT is null
                        then 1 else 0 end as Integer)                as MIGRATED_ISSUE,
                cast(case when ch.STATUS_ID <> 'STAT08' then ''
                        when ca.CLAIM_AMOUNT is null then 'Migrated – Review'
                        else 'Migrated' end as String(20))           as MIGRATED_CHECK,
                cast(case when ch.STATUS_ID = 'STAT08'
                        and ca.CLAIM_AMOUNT is null
                        then 2 else 0 end as Integer)                as MIGRATED_CRIT
        }
        where ch.CLAIM_TYPE_ID = 'MEDICAL'
        and ch.STATUS_ID not in ('STAT01', 'STAT07');

    /** Pay & Claim tab – one row per claim + dependent. */
    @readonly
    @cds.redirection.target: false
    entity ZMED_PAYCLAIM_TRACK as
        select from ZMED_PAYCLAIM_HDR as h
        inner join ZMED_RPT_CLM_DEP as cd
            on cd.CLAIM_ID = h.CLAIM_ID
        left join ECLAIM.ZEMP_DEPENDENT as d
            on  d.EMP_ID       = h.EEID
            and d.DEPENDENT_NO = cd.DEPENDENT
        left join ECLAIM.ZEMP_RELATIONSHIP as rel
            on rel.RELATIONSHIP_TYPE_ID = d.RELATIONSHIP
        {
            key cast(h.CLAIM_ID || '|' || coalesce(cd.DEPENDENT, '') as String(255)) as ROW_KEY,
                cast(h.CLAIM_ID as String)                             as CLAIM_ID,
                h.EEID,
                h.ENTITLEMENT_YEAR,
                cast(cd.POLICY_YEAR as String(4))                      as POLICY_YEAR,
                cast(case
                    when cd.DEPENDENT is null or cd.DEPENDENT = '' then 'Self'
                    when d.LEGAL_NAME is null then 'Unknown (' || cd.DEPENDENT || ')'
                    else d.LEGAL_NAME
                        || ' (' || coalesce(rel.RELATIONSHIP_TYPE_DESC, '-')
                        || ', ' || coalesce(cast(years_between(d.DOB, h.SUBMITTED_DATE) as String), '-')
                        || ')'
                end as String(200))                                    as DEPENDENT_NAME,
                cast(cd.PROVIDER_NAME as String(500))                  as PROVIDER_NAME,
                cast(case when h.AMOUNT_CLAIMED  is not null then cd.CLAIM_AMOUNT end as Decimal(16, 2)) as AMOUNT_CLAIMED,
                cast(case when h.AMOUNT_APPROVED is not null then cd.CLAIM_AMOUNT end as Decimal(16, 2)) as AMOUNT_APPROVED,
                h.STATUS,
                h.STATUS_CRIT,
                h.SUBMITTED_DATE,
                h.PAYMENT_DATE,
                h.MIGRATED_CHECK,
                h.MIGRATED_CRIT
        };


    // ---------------------------------------------------------------------
    //  9. Employee summary (summary list)
    //     Only employees with medical activity in that entitlement year.
    // ---------------------------------------------------------------------

    @readonly
    @cds.redirection.target: false
    entity ZMED_EMP_ACT_LINES as
        select from ZMED_ADV_HDR {
            key cast('A|' || REQUEST_ID as String(255)) as ACT_KEY,
                EEID,
                ENTITLEMENT_YEAR,
                IS_OUTSTANDING                          as OUTSTANDING,
                IS_OVERDUE                              as OVERDUE,
                REFUND_MISMATCH                         as MISMATCH,
                IS_MIGRATED                             as MIGRATED,
                MIGRATED_ISSUE                          as MIG_ISSUE
        }
        union all
        select from ZMED_PAYCLAIM_HDR {
            key cast('C|' || CLAIM_ID as String(255))   as ACT_KEY,
                EEID,
                ENTITLEMENT_YEAR,
                cast(0 as Integer)                      as OUTSTANDING,
                cast(0 as Integer)                      as OVERDUE,
                cast(0 as Integer)                      as MISMATCH,
                IS_MIGRATED                             as MIGRATED,
                MIGRATED_ISSUE                          as MIG_ISSUE
        };

    @readonly
    @cds.redirection.target: false
    entity ZMED_EMP_ACT as
        select from ZMED_EMP_ACT_LINES {
            key EEID,
            key ENTITLEMENT_YEAR,
                cast(sum(OUTSTANDING) as Integer) as OUTSTANDING_COUNT,
                cast(sum(OVERDUE)     as Integer) as OVERDUE_COUNT,
                cast(sum(MISMATCH)    as Integer) as MISMATCH_COUNT,
                cast(sum(MIGRATED)    as Integer) as MIGRATED_COUNT,
                cast(sum(MIG_ISSUE)   as Integer) as MIGRATED_ISSUE_COUNT
        }
        group by EEID, ENTITLEMENT_YEAR;

    @readonly
    entity ZMED_EMP_SUMMARY as
        select from ZMED_EMP_ACT as a
        inner join ECLAIM.ZEMP_MASTER as e
            on e.EEID = a.EEID
        // ⚠ Use the same service-qualified name that already works in your project
        left join ECLAIM_VIEW_SRV.ZMED_ENTITLEMENT_BAL as b
            on  b.EEID             = a.EEID
            and b.ENTITLEMENT_YEAR = a.ENTITLEMENT_YEAR
        left join ZMED_RPT_USAGE as ru
            on  ru.EEID             = a.EEID
            and ru.ENTITLEMENT_YEAR = a.ENTITLEMENT_YEAR
        {
            key a.EEID,
            key a.ENTITLEMENT_YEAR,
                e.NAME,
                b.ENTITLED_AMOUNT,
                b.CLAIMED_AMOUNT                                       as USED_AMOUNT,
                b.PENDING_REQUEST_AMOUNT                               as PENDING_AMOUNT,
                b.NET_BALANCE                                          as BALANCE,
                cast(case when b.NET_BALANCE < 0 then 1 else 3 end as Integer) as BALANCE_CRIT,
                a.OUTSTANDING_COUNT,
                a.OVERDUE_COUNT,
                cast(case when a.OVERDUE_COUNT > 0 then 1 else 0 end as Integer) as OVERDUE_CRIT,
                a.MISMATCH_COUNT,
                cast(case when a.MISMATCH_COUNT > 0 then 2 else 0 end as Integer) as MISMATCH_CRIT,
                a.MIGRATED_COUNT,
                cast(case when a.MIGRATED_COUNT > 0
                        and ( a.MIGRATED_ISSUE_COUNT > 0
                                or b.NET_BALANCE <> coalesce(b.ENTITLED_AMOUNT, 0)
                                    - coalesce(ru.RPT_CLAIMED, 0) - coalesce(ru.RPT_PENDING, 0) )
                        then 2 else 0 end as Integer)                as MIGRATED_CRIT,
                cast(case when b.NET_BALANCE = coalesce(b.ENTITLED_AMOUNT, 0)
                            - coalesce(ru.RPT_CLAIMED, 0) - coalesce(ru.RPT_PENDING, 0)
                        then 'Tally' else 'Not Tally' end as String(10)) as BALANCE_CHECK,
                cast(case when b.NET_BALANCE = coalesce(b.ENTITLED_AMOUNT, 0)
                            - coalesce(ru.RPT_CLAIMED, 0) - coalesce(ru.RPT_PENDING, 0)
                        then 3 else 1 end as Integer)                as BALANCE_CHECK_CRIT
        };


    type DocumentData {
        CLAIM_ID      : String;
        FI_DOC_ID     : String;
        FI_DOC_YEAR   : String;
        FI_DOC_COCODE : String;
    };

    type ReleaseLog {
        CLAIM_ID               : String;
        EARMARKED_FUNDS_DOC_ID : String;
        STATUS_CODE            : String;
    };

    action   batchUpdateFIDoc(aDocument: many DocumentData)                                              returns Response;

    action   batchUpdateReleaseLog(aReleaseLog: many ReleaseLog)                                         returns Response;        

    type WBSIORecord {
        WbsCode        : String;
        Io             : String;
        WbsDescription : String;
        CommitmentItem : String;
        Status         : String;
        CostCenter     : String;
    };

    action   updateWBSIOCode(aRecords: many WBSIORecord)                                                 returns Response;    

};
