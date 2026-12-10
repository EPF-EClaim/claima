sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/ui/Device",
    "claima/utils/Constants"
],
    function (JSONModel, Device, Constants) {
        "use strict";

        return {
            /**
             * Provides runtime information for the device the UI5 app is running on as a JSONModel.
             * @returns {sap.ui.model.json.JSONModel} The device model.
             */
            createDeviceModel: function () {
                var oModel = new JSONModel(Device);
                oModel.setDefaultBindingMode("OneWay");
                return oModel;
            },

            createConstantModel: function () {
                var oModel = new JSONModel(Constants);
                oModel.setDefaultBindingMode("OneWay");
                return oModel;
            },

            createSessionModel: function () {
                var oSessionModel = new JSONModel({
                    userType: "UNKNOWN",
                    origin: "",
                    grade: "",
                    department: "",
                    position: "",
                    userName: "",
                    initials: ""
                });
                return oSessionModel;
            },

            createUserIdModel: function () {
                var oUserIdModel = new JSONModel({
                    "userId": "",
                    "email": ""
                });
                return oUserIdModel;
            },

            createImageModel: function () {
                var oImageModel = new JSONModel({
                    homeIcon: sap.ui.require.toUrl("claima/images/EPFLogo.png")
                });
                return oImageModel;
            },

            createRoleModel: function () {
                var oRoleModel = new JSONModel({
                    isClaimant: false,
                    isApprover: false,
                    isDTDAdmin: false,
                    isAdminCC: false,
                    isAdminSystem: false,
                    isCCCAdmin: false, 
                    isPMDMedicalTeam: false,
                    DTDAdmin_role: false, 
                    JKEW_role: false,
                    Admin_role: false,
                    CCC_Admin: false,
                    GA_role: false
                });
                return oRoleModel;
            }, 

            createClaimHeaderEditableModel: function () {
                const oHeaderEditable = {
                    "startTrip": false,
                    "endTrip": false,
                    "startEvent": false,
                    "endEvent": false,
                    "startEventRequired" : false,
                    "endEventRequired": false,
                    "location": false,
                    "comment": false,
                    "altCostCenter": false,
                    "projectCode": false,
                    "saveHeader": false,
                };

                return new JSONModel(
                    Object.assign({}, oHeaderEditable)
                );
            },

            createEditButtonModel: function () {
                const oEditButtonModel = new JSONModel({
                    state: false 
                });
                return oEditButtonModel;
            }
        };

    });