# EN-STORE TEAM — تطبيق iOS

هذا هو نفس تطبيق EN-STORE TEAM الخاص بالمبيعات والمخزون والمزامنة عبر Firebase، لكن بمشروع iOS أصلي باستخدام Capacitor وWKWebView.

## إنشاء نسخة iOS

تجد Workflow باسم **Build EN-STORE TEAM for iOS** داخل GitHub Actions. يعمل على macOS، ويجمع مشروع Xcode ونسخة Simulator غير موقعة.

1. افتح تبويب Actions، واختر Build EN-STORE TEAM for iOS.
2. عند نجاح التشغيل، حمّل EN-STORE-TEAM-iOS-PROJECT من Artifacts.
3. فك ZIP الخارجي؛ ستجد EN-STORE-TEAM-iOS-Xcode-Project.zip وEN-STORE-TEAM-iOS-Simulator.zip.
4. ملف Simulator خاص بالمحاكي ولا يثبت مباشرة على iPhone.

## تثبيت على iPhone فعلي

يلزم Mac مع Xcode وحساب Apple لتوقيع التطبيق.

1. فك EN-STORE-TEAM-iOS-Xcode-Project.zip على Mac.
2. افتح Terminal من داخل مجلد المشروع، ثم نفذ `npm install --legacy-peer-deps` و`npm install @capacitor/ios@7 --legacy-peer-deps`.
3. نفذ `npx cap sync ios` وتأكد من وجود CocoaPods و Xcode.
4. افتح `ios/App/App.xcworkspace` باستخدام Xcode.
5. اختر App target ثم Signing & Capabilities ثم تفعيل Automatically manage signing، واختيار حساب Apple (Team).
6. صِل iPhone، واختره كهدف، ثم شغل التطبيق باستخدام Xcode (Run).

للتوزيع على موظفين آخرين عن طريق TestFlight أو App Store، يتطلب الأمر عضوية Apple Developer Program وإعداد التوقيع والتوزيع. لا تشارك ملفات شهادات التوقيع أو كلمات السر في المحادثات أو ملفات GitHub العامة.

## تنبيه

- هذه الحزمة لا تتضمن IPA موقّعاً قابلاً للتثبيت مباشرة؛ إنتاج ذلك يتطلب صلاحيات وتوقيع Apple.
- التطبيق يقرأ ويكتب بيانات المتجر عبر Firebase ويحتاج اتصالاً بالإنترنت للعمل بشكل صحيح.
- فتح الكاميرا ومسح الباركود على iPhone الحقيقي يحتاج إلى اختبار عملي؛ تمت إضافة NSCameraUsageDescription لمشروع iOS.
- فصل صلاحيات المدير والموظف ما زال على مستوى الواجهة فقط، وقواعد Firebase تحتاج تقوية للتحكم الأمني الكامل.
