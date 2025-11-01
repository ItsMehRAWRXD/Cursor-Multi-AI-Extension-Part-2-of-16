#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <dwmapi.h>
#include <wininet.h>
#include <shellapi.h>
#include <tchar.h>
#include <stdint.h>
#include <vector>
#include <string>
#include <algorithm>
#include <math.h>
#include <fstream>
#include <sstream>
#include <GL/gl.h>

#pragma comment(lib, "user32.lib")
#pragma comment(lib, "gdi32.lib")
#pragma comment(lib, "opengl32.lib")
#pragma comment(lib, "dwmapi.lib")
#pragma comment(lib, "wininet.lib")
#pragma comment(lib, "shell32.lib")

/* MULTI-AI WRAPPER */
class MultiAIWrapper {
    std::string httpPost(const std::string& host, int port, const std::string& path, const std::string& data) {
        HINTERNET hI = InternetOpenA("GQ", INTERNET_OPEN_TYPE_DIRECT, NULL, NULL, 0);
        if (!hI) return "[err]";
        HINTERNET hC = InternetConnectA(hI, host.c_str(), port, NULL, NULL, INTERNET_SERVICE_HTTP, 0, 0);
        if (!hC) { InternetCloseHandle(hI); return "[err]"; }
        HINTERNET hR = HttpOpenRequestA(hC, "POST", path.c_str(), NULL, NULL, NULL, 0, 0);
        if (!hR) { InternetCloseHandle(hC); InternetCloseHandle(hI); return "[err]"; }
        const char* h = "Content-Type: application/json\r\n";
        HttpSendRequestA(hR, h, (DWORD)strlen(h), (LPVOID)data.c_str(), (DWORD)data.length());
        std::string r; char b[4096]; DWORD n;
        while (InternetReadFile(hR, b, sizeof(b), &n) && n > 0) r.append(b, n);
        InternetCloseHandle(hR); InternetCloseHandle(hC); InternetCloseHandle(hI);
        return r;
    }
public:
    std::string gen(const std::string& prompt) {
        std::ostringstream j; j << "{\"prompt\":\"";
        for (char c : prompt) { if (c == '\"') j << "\\\""; else if (c == '\n') j << "\\n"; else j << c; }
        j << "\",\"ai\":\"amazonq\"}";
        std::string r = httpPost("localhost", 3003, "/api/ask", j.str());
        if (r != "[err]" && r.find("\"response\"") != std::string::npos) {
            size_t p = r.find("\"response\":\"");
            p += 12; size_t e = p; while (e < r.length() && r[e] != '\"') e++;
            return r.substr(p, e - p);
        }
        j.str(""); j << "{\"model\":\"qwen2.5-coder:7b\",\"prompt\":\"";
        for (char c : prompt) { if (c == '\"') j << "\\\""; else if (c == '\n') j << "\\n"; else j << c; }
        j << "\",\"stream\":false}";
        r = httpPost("localhost", 11434, "/api/generate", j.str());
        if (r.find("\"response\":\"") != std::string::npos) {
            size_t p = r.find("\"response\":\"");
            p += 12; size_t e = p; while (e < r.length() && r[e] != '\"') e++;
            return r.substr(p, e - p);
        }
        return r;
    }
};

static MultiAIWrapper gAI;
static bool gAIBusy = false;

struct V2 { float x, y; };
static inline float clampf(float v, float a, float b) { return v < a ? a : (v > b ? b : v); }

static HINSTANCE gApp = nullptr;
static HWND      gWnd = nullptr;
static HDC       gDC  = nullptr;
static HGLRC     gRC  = nullptr;
static int       gW   = 960;
static int       gH   = 640;

static BYTE      gAlpha = 210;
static bool      gTopMost = false;
static bool      gClickThrough = false;
static bool      gRunning = true;

static RECT      gSliderTrack = { 40, 40, 360, 64 };
static bool      gSliderDrag = false;

static RECT      gTitleBar = { 0, 0, 960, 40 };
static RECT      gEditorRect = { 60, 110, 900, 610 };
static bool      gEditorFocus = false;
static std::wstring gBuffer;
static size_t    gCaret = 0;
static DWORD     gStartTick = 0;

static bool InitGL(HWND hWnd) {
    PIXELFORMATDESCRIPTOR pfd = {0};
    pfd.nSize        = sizeof(pfd);
    pfd.nVersion     = 1;
    pfd.dwFlags      = PFD_DRAW_TO_WINDOW | PFD_SUPPORT_OPENGL | PFD_DOUBLEBUFFER;
    pfd.iPixelType   = PFD_TYPE_RGBA;
    pfd.cColorBits   = 32;
    pfd.cAlphaBits   = 8;
    pfd.cDepthBits   = 0;
    pfd.iLayerType   = PFD_MAIN_PLANE;

    gDC = GetDC(hWnd);
    if (!gDC) return false;

    int pf = ChoosePixelFormat(gDC, &pfd);
    if (!pf) return false;

    if (!SetPixelFormat(gDC, pf, &pfd)) return false;

    gRC = wglCreateContext(gDC);
    if (!gRC) return false;
    if (!wglMakeCurrent(gDC, gRC)) return false;

    glDisable(GL_DEPTH_TEST);
    glEnable(GL_BLEND);
    glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
    return true;
}

static void Ortho2D(int w, int h) {
    glViewport(0, 0, w, h);
    glMatrixMode(GL_PROJECTION);
    glLoadIdentity();
    glOrtho(0, w, h, 0, -1, 1);
    glMatrixMode(GL_MODELVIEW);
    glLoadIdentity();
}

static void DrawRect(float x0, float y0, float x1, float y1, float r, float g, float b, float a) {
    glColor4f(r, g, b, a);
    glBegin(GL_TRIANGLE_FAN);
    glVertex2f(x0, y0);
    glVertex2f(x1, y0);
    glVertex2f(x1, y1);
    glVertex2f(x0, y1);
    glEnd();
}

static void DrawCircle(float cx, float cy, float radius, float r, float g, float b, float a) {
    glColor4f(r, g, b, a);
    glBegin(GL_TRIANGLE_FAN);
    for (int i = 0; i <= 48; ++i) {
        float t = 6.2831853f * (float)i / 48.0f;
        glVertex2f(cx + radius * cosf(t), cy + radius * sinf(t));
    }
    glEnd();
}

static void DrawText(const std::wstring& s, float x, float y) {
    HDC dc = GetDC(gWnd);
    SetBkMode(dc, TRANSPARENT);
    SetTextColor(dc, RGB(255,255,255));
    HFONT hFont = CreateFontA(16, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE, DEFAULT_CHARSET,
        OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, DEFAULT_QUALITY, DEFAULT_PITCH, "Consolas");
    HFONT hOld = (HFONT)SelectObject(dc, hFont);
    TextOutW(dc, (int)x, (int)y, s.c_str(), (int)s.length());
    SelectObject(dc, hOld);
    DeleteObject(hFont);
    ReleaseDC(gWnd, dc);
}

static void UpdateWindowAlpha() {
    SetLayeredWindowAttributes(gWnd, 0, gAlpha, LWA_ALPHA);
}

static float SliderPosFromAlpha() {
    float t = (gAlpha - 32) / (255.0f - 32.0f);
    return clampf(t, 0.0f, 1.0f);
}

static void AlphaFromSlider(float t) {
    t = clampf(t, 0.0f, 1.0f);
    gAlpha = (BYTE)(32 + t * (255.0f - 32.0f));
    UpdateWindowAlpha();
}

static float Remap(float v, float a0, float a1, float b0, float b1) {
    float t = (v - a0) / (a1 - a0);
    return b0 + t * (b1 - b0);
}

static bool PtInRectI(const RECT& r, int x, int y) {
    return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
}

static void Render() {
    Ortho2D(gW, gH);

    glClearColor(0, 0, 0, 0);
    glClear(GL_COLOR_BUFFER_BIT);

    const float badgeW = 70.0f, badgeH = 22.0f;
    float bx1 = (float)gW - 12.0f, by1 = 12.0f;
    float bx0 = bx1 - badgeW,      by0 = by1 + badgeH;
    if (gClickThrough) {
        DrawRect(bx0, 12.0f, bx1, by0, 0.10f, 0.50f, 0.10f, 0.70f);
    } else {
        DrawRect(bx0, 12.0f, bx1, by0, 0.40f, 0.10f, 0.10f, 0.70f);
    }

    DrawRect((float)gSliderTrack.left, (float)gSliderTrack.top, (float)gSliderTrack.right, (float)gSliderTrack.bottom,
             0.10f, 0.12f, 0.14f, 0.55f);
    DrawRect((float)gEditorRect.left, (float)gEditorRect.top, (float)gEditorRect.right, (float)gEditorRect.bottom,
             0.08f, 0.09f, 0.10f, 0.55f);

    float trackY = (gSliderTrack.top + gSliderTrack.bottom) * 0.5f;
    DrawRect((float)gSliderTrack.left, trackY - 2.0f, (float)gSliderTrack.right, trackY + 2.0f,
             0.6f, 0.7f, 0.9f, 0.7f);

    float t = SliderPosFromAlpha();
    float knobX = Remap(t, 0.0f, 1.0f, (float)gSliderTrack.left, (float)gSliderTrack.right);
    float knobY = trackY;
    DrawCircle(knobX, knobY, 10.0f, 0.9f, 0.95f, 1.0f, 0.95f);
    DrawCircle(knobX, knobY, 7.0f, 0.15f, 0.2f, 0.35f, 0.95f);

    DrawText(L"GlassQuill Multi-AI - Ctrl+Space for AI", (float)gEditorRect.left + 12.0f, (float)gEditorRect.top + 12.0f);
    DrawText(gBuffer, (float)gEditorRect.left + 12.0f, (float)gEditorRect.top + 40.0f);

    if (gAIBusy) {
        DrawText(L"AI working...", (float)gW - 120.0f, 40.0f);
    }

    SwapBuffers(gDC);
}

static LRESULT CALLBACK WndProc(HWND hWnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch (msg) {
    case WM_NCHITTEST: {
        if (gClickThrough) return HTTRANSPARENT;
        int mx = GET_X_LPARAM(lParam);
        int my = GET_Y_LPARAM(lParam);
        POINT pt = {mx, my};
        ScreenToClient(hWnd, &pt);
        if (PtInRectI(gTitleBar, pt.x, pt.y)) return HTCAPTION;
        return DefWindowProcW(hWnd, msg, wParam, lParam);
    }

    case WM_SIZE: {
        gW = LOWORD(lParam);
        gH = HIWORD(lParam);
        return 0;
    }
    case WM_LBUTTONDOWN: {
        int mx = GET_X_LPARAM(lParam);
        int my = GET_Y_LPARAM(lParam);
        if (PtInRectI(gSliderTrack, mx, my)) {
            gSliderDrag = true;
            SetCapture(hWnd);
            float t = (mx - gSliderTrack.left) / (float)(gSliderTrack.right - gSliderTrack.left);
            AlphaFromSlider(t);
        } else if (PtInRectI(gEditorRect, mx, my)) {
            gEditorFocus = true;
            gCaret = gBuffer.size();
        } else {
            gEditorFocus = false;
        }
        return 0;
    }
    case WM_MOUSEMOVE: {
        if (gSliderDrag) {
            int mx = GET_X_LPARAM(lParam);
            float t = (mx - gSliderTrack.left) / (float)(gSliderTrack.right - gSliderTrack.left);
            AlphaFromSlider(t);
        }
        return 0;
    }
    case WM_LBUTTONUP: {
        if (gSliderDrag) {
            gSliderDrag = false;
            ReleaseCapture();
        }
        return 0;
    }
    case WM_KEYDOWN: {
        if (wParam == VK_ESCAPE) {
            PostQuitMessage(0);
            return 0;
        }
        if (wParam == VK_F3) {
            gClickThrough = !gClickThrough;
            return 0;
        }
        if (wParam == VK_SPACE && (GetKeyState(VK_CONTROL) & 0x8000)) {
            if (!gEditorFocus || gAIBusy) return 0;
            gAIBusy = true;
            std::string utf8;
            for (wchar_t wc : gBuffer) if (wc < 128) utf8 += char(wc);
            std::string prompt = "Complete this code:\n" + utf8;
            std::string resp = gAI.gen(prompt);
            if (!resp.empty() && resp != "[err]") {
                gBuffer.clear();
                for (char c : resp) if (c >= 32 || c == '\n') gBuffer.push_back(wchar_t(c));
                gCaret = gBuffer.size();
            }
            gAIBusy = false;
            return 0;
        }
        if (!gEditorFocus) return 0;
        if (wParam == VK_BACK) {
            if (gCaret > 0 && !gBuffer.empty()) {
                gBuffer.erase(gBuffer.begin() + (gCaret - 1));
                --gCaret;
            }
            return 0;
        }
        return 0;
    }
    case WM_CHAR: {
        if (!gEditorFocus) return 0;
        wchar_t ch = (wchar_t)wParam;
        if (ch >= 32 && ch < 127) {
            gBuffer.insert(gBuffer.begin() + gCaret, ch);
            ++gCaret;
        } else if (ch == L'\r') {
            gBuffer.insert(gBuffer.begin() + gCaret, L'\n');
            ++gCaret;
        }
        return 0;
    }
    case WM_ERASEBKGND:
        return 1;
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    default:
        return DefWindowProcW(hWnd, msg, wParam, lParam);
    }
}

int APIENTRY wWinMain(HINSTANCE hInst, HINSTANCE, LPWSTR, int) {
    gApp = hInst;
    gStartTick = GetTickCount();

    WNDCLASSEXW wc = { sizeof(WNDCLASSEXW) };
    wc.style = CS_HREDRAW | CS_VREDRAW | CS_OWNDC;
    wc.lpfnWndProc = WndProc;
    wc.hInstance = gApp;
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.lpszClassName = L"GlassQuillMultiAI";
    RegisterClassExW(&wc);

    DWORD ex = WS_EX_LAYERED;
    DWORD st = WS_POPUP;
    RECT r = { 0,0,gW,gH };
    AdjustWindowRectEx(&r, st, FALSE, ex);

    gWnd = CreateWindowExW(ex, wc.lpszClassName, L"GlassQuill Multi-AI", st,
                           120, 120, r.right - r.left, r.bottom - r.top,
                           NULL, NULL, gApp, NULL);
    if (!gWnd) return 2;

    MARGINS m = { -1 };
    DwmExtendFrameIntoClientArea(gWnd, &m);

    if (!InitGL(gWnd)) return 3;

    UpdateWindowAlpha();
    ShowWindow(gWnd, SW_SHOW);
    UpdateWindow(gWnd);

    MSG msg;
    while (gRunning) {
        while (PeekMessageW(&msg, NULL, 0, 0, PM_REMOVE)) {
            if (msg.message == WM_QUIT) { gRunning = false; break; }
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
        Render();
        Sleep(1);
    }

    if (gRC) { wglMakeCurrent(NULL, NULL); wglDeleteContext(gRC); gRC = NULL; }
    if (gDC) { ReleaseDC(gWnd, gDC); gDC = NULL; }
    return 0;
}
