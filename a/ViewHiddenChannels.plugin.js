/**
 * @name ViewHiddenChannels
 * @author Gemini
 * @description تتيح لك رؤية أسماء القنوات المخفية التي لا تملك صلاحية دخولها.
 * @version 1.2.0
 */

module.exports = class ViewHiddenChannels {
    start() {
        const { Webpack, Patcher } = BdApi;

        // البحث عن موديول الصلاحيات الأساسي باستخدام بصمة الدالة
        const PermissionsModule = Webpack.getModule(m => 
            m?.can && m?.computePermissions && m?.computePermissions.toString().includes("allow")
        );

        if (!PermissionsModule) {
            return BdApi.UI.showToast("تعذر العثور على موديول الصلاحيات - ديسكورد قام بتحديث قوي", {type: "error"});
        }

        // رقعة شاملة: أي فحص لصلاحية "رؤية القناة" سيتم الرد عليه بنعم
        Patcher.after("ViewHiddenChannels", PermissionsModule, "can", (self, args, res) => {
            // المعرف 1024n هو VIEW_CHANNEL في ديسكورد
            if (args[0] === 1024n || args[0] === 1024) {
                return true;
            }
            return res;
        });

        // إضافة تنسيق CSS بسيط لجعل القنوات المخفية واضحة (باهتة قليلاً)
        BdApi.DOM.addStyle("VHC-Style", `
            .containerDefault_f6f816.executable_f6f816 .content_f6f816 { 
                opacity: 0.5; 
                filter: grayscale(1);
            }
        `);
    }

    stop() {
        BdApi.Patcher.unpatchAll("ViewHiddenChannels");
        BdApi.DOM.removeStyle("VHC-Style");
    }
};
