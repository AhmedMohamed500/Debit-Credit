# Unified student navigation

| Arabic | English | Destination |
| --- | --- | --- |
| الرئيسية | Home | `/game` |
| رحلتي | My Journey | `/journey` |
| التدريب الحر | Practice Labs | `/academy` |
| المنافسات | Competition | `/competition` |
| ملفي المهني | Career Profile | `/career-profile` |

`lib/platform/student-navigation.ts` owns the primary destinations and active-section mapping. `PlatformNav` uses this configuration, provides theme and language utilities, links to sign-in or account privacy, and provides a keyboard-dismissable mobile menu. Sign-out remains in the existing account controls. Supporting menus label only the current workspace.

The language utility retains supported activity identifiers, free practice, known Academy anchors and safe return links. Only approved internal mission paths can receive the return destination. Employee and candidate views retain their own navigation and access controls.

[Journey and entry points](STUDENT-USER-JOURNEY-V1.md)
