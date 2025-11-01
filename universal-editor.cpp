#include <windows.h>
#include <gl/gl.h>
#include <sapi.h>
#include <string>
#include <vector>
#include <map>

#pragma comment(lib, "opengl32.lib")
#pragma comment(lib, "sapi.lib")

class UniversalEditor {
private:
    HWND hwnd;
    HDC hdc;
    HGLRC hrc;
    std::vector<std::wstring> buffer;
    std::map<wchar_t, int> emojiMap;
    int cx = 0, cy = 0;
    float time = 0;
    ISpVoice* voice;
    bool touchMode = false;
    
public:
    void Init(HWND window) {
        hwnd = window;
        hdc = GetDC(hwnd);
        
        PIXELFORMATDESCRIPTOR pfd = {sizeof(PIXELFORMATDESCRIPTOR), 1, PFD_DRAW_TO_WINDOW | PFD_SUPPORT_OPENGL | PFD_DOUBLEBUFFER, PFD_TYPE_RGBA, 32};
        SetPixelFormat(hdc, ChoosePixelFormat(hdc, &pfd), &pfd);
        hrc = wglCreateContext(hdc);
        wglMakeCurrent(hdc, hrc);
        
        glEnable(GL_BLEND);
        glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
        
        // Initialize voice
        CoInitialize(NULL);
        CoCreateInstance(CLSID_SpVoice, NULL, CLSCTX_ALL, IID_ISpVoice, (void**)&voice);
        
        // Enable touch
        RegisterTouchWindow(hwnd, 0);
        
        // Emoji mapping
        emojiMap[L'😀'] = 1; emojiMap[L'❤'] = 2; emojiMap[L'🚀'] = 3;
        emojiMap[L'💻'] = 4; emojiMap[L'🎨'] = 5; emojiMap[L'✨'] = 6;
        
        buffer.push_back(L"");
    }
    
    void Render() {
        time += 0.016f;
        
        glClear(GL_COLOR_BUFFER_BIT);
        glLoadIdentity();
        
        // Silverstone shimmer
        glBegin(GL_QUADS);
        for (int i = 0; i < 30; i++) {
            float x = sin(time * 0.08f + i) * 0.4f;
            float y = cos(time * 0.12f + i) * 0.3f;
            float alpha = (sin(time * 2 + i) + 1) * 0.03f;
            
            glColor4f(0.78f, 0.78f, 0.8f, alpha);
            glVertex2f(x - 0.005f, y - 0.005f);
            glVertex2f(x + 0.005f, y - 0.005f);
            glVertex2f(x + 0.005f, y + 0.005f);
            glVertex2f(x - 0.005f, y + 0.005f);
        }
        glEnd();
        
        // Text & emoji rendering
        for (int y = 0; y < buffer.size(); y++) {
            for (int x = 0; x < buffer[y].length(); x++) {
                wchar_t c = buffer[y][x];
                float posX = x * 0.025f - 0.95f;
                float posY = 0.9f - y * 0.06f;
                
                if (emojiMap.count(c)) {
                    RenderEmoji(emojiMap[c], posX, posY);
                } else if (c >= 32 && c <= 126) {
                    RenderChar(c, posX, posY);
                } else if (c > 126) {
                    // Render Unicode as safe fallback
                    RenderUnicode(c, posX, posY);
                }
            }
        }
        
        // Pulsing cursor
        float pulse = (sin(time * 6) + 1) * 0.4f + 0.2f;
        glColor4f(0.85f, 0.85f, 0.9f, pulse);
        glLineWidth(2);
        glBegin(GL_LINES);
        float cursorX = cx * 0.025f - 0.95f;
        float cursorY = 0.9f - cy * 0.06f;
        glVertex2f(cursorX, cursorY);
        glVertex2f(cursorX, cursorY - 0.05f);
        glEnd();
        
        SwapBuffers(hdc);
    }
    
    void RenderChar(wchar_t c, float x, float y) {
        glColor3f(0.82f, 0.82f, 0.85f);
        glPointSize(2);
        glBegin(GL_POINTS);
        
        // Simple bitmap patterns
        if (c >= L'A' && c <= L'Z') {
            // Capital letters
            for (int i = 0; i < 5; i++) {
                for (int j = 0; j < 3; j++) {
                    glVertex2f(x + j * 0.003f, y - i * 0.008f);
                }
            }
        } else if (c >= L'a' && c <= L'z') {
            // Lowercase
            for (int i = 0; i < 4; i++) {
                for (int j = 0; j < 3; j++) {
                    glVertex2f(x + j * 0.003f, y - i * 0.008f - 0.01f);
                }
            }
        } else {
            // Default character
            glVertex2f(x, y);
            glVertex2f(x + 0.008f, y);
            glVertex2f(x, y - 0.02f);
            glVertex2f(x + 0.008f, y - 0.02f);
        }
        glEnd();
    }
    
    void RenderUnicode(wchar_t c, float x, float y) {
        // Safe fallback for any Unicode character
        glColor3f(0.7f, 0.7f, 0.8f);
        glPointSize(3);
        glBegin(GL_POINTS);
        // Render as distinctive pattern
        glVertex2f(x, y);
        glVertex2f(x + 0.004f, y - 0.004f);
        glVertex2f(x + 0.008f, y);
        glVertex2f(x + 0.004f, y + 0.004f);
        glEnd();
    }
    
    void RenderEmoji(int type, float x, float y) {
        glPointSize(4);
        
        switch(type) {
            case 1: // 😀
                glColor3f(1.0f, 0.8f, 0.2f);
                glBegin(GL_POLYGON);
                for (int i = 0; i < 8; i++) {
                    float angle = i * 3.14159f / 4;
                    glVertex2f(x + cos(angle) * 0.01f, y + sin(angle) * 0.01f);
                }
                glEnd();
                break;
                
            case 2: // ❤
                glColor3f(1.0f, 0.2f, 0.3f);
                glBegin(GL_TRIANGLES);
                glVertex2f(x, y - 0.01f);
                glVertex2f(x - 0.008f, y + 0.005f);
                glVertex2f(x + 0.008f, y + 0.005f);
                glEnd();
                break;
                
            case 3: // 🚀
                glColor3f(0.7f, 0.7f, 0.9f);
                glBegin(GL_TRIANGLES);
                glVertex2f(x, y + 0.01f);
                glVertex2f(x - 0.005f, y - 0.01f);
                glVertex2f(x + 0.005f, y - 0.01f);
                glEnd();
                break;
                
            case 4: // 💻
                glColor3f(0.3f, 0.3f, 0.3f);
                glBegin(GL_QUADS);
                glVertex2f(x - 0.01f, y - 0.008f);
                glVertex2f(x + 0.01f, y - 0.008f);
                glVertex2f(x + 0.01f, y + 0.008f);
                glVertex2f(x - 0.01f, y + 0.008f);
                glEnd();
                break;
                
            case 5: // 🎨
                glColor3f(0.8f, 0.4f, 0.9f);
                glBegin(GL_POINTS);
                glVertex2f(x, y);
                glVertex2f(x + 0.005f, y + 0.005f);
                glVertex2f(x - 0.005f, y - 0.005f);
                glEnd();
                break;
                
            case 6: // ✨
                glColor3f(1.0f, 1.0f, 0.8f);
                glBegin(GL_LINES);
                glVertex2f(x - 0.008f, y); glVertex2f(x + 0.008f, y);
                glVertex2f(x, y - 0.008f); glVertex2f(x, y + 0.008f);
                glVertex2f(x - 0.006f, y - 0.006f); glVertex2f(x + 0.006f, y + 0.006f);
                glVertex2f(x - 0.006f, y + 0.006f); glVertex2f(x + 0.006f, y - 0.006f);
                glEnd();
                break;
        }
    }
    
    void OnChar(wchar_t c) {
        if (c == L'\r') {
            buffer.insert(buffer.begin() + cy + 1, L"");
            cy++;
            cx = 0;
        } else if (c == L'\b') {
            if (cx > 0) {
                buffer[cy].erase(cx - 1, 1);
                cx--;
            } else if (cy > 0) {
                cx = buffer[cy - 1].length();
                buffer[cy - 1] += buffer[cy];
                buffer.erase(buffer.begin() + cy);
                cy--;
            }
        } else if (c >= 32 && c <= 0xFFFF) {
            // Accept all Unicode characters safely
            buffer[cy].insert(cx, 1, c);
            cx++;
            
            // Voice feedback
            if (voice && c >= L'A' && c <= L'z') {
                std::wstring speak = L"";
                speak += c;
                voice->Speak(speak.c_str(), SPF_ASYNC, NULL);
            }
        }
    }
    
    void OnKey(int key) {
        switch(key) {
            case VK_LEFT: if (cx > 0) cx--; break;
            case VK_RIGHT: if (cx < buffer[cy].length()) cx++; break;
            case VK_UP: if (cy > 0) { cy--; cx = min(cx, (int)buffer[cy].length()); } break;
            case VK_DOWN: if (cy < buffer.size() - 1) { cy++; cx = min(cx, (int)buffer[cy].length()); } break;
            case VK_F1: 
                if (voice) voice->Speak(L"Touch mode activated", SPF_ASYNC, NULL);
                touchMode = !touchMode;
                break;
        }
    }
    
    void OnTouch(int x, int y) {
        if (!touchMode) return;
        
        // Convert screen coords to text position
        int newCx = (x + 950) / 25;
        int newCy = (900 - y) / 60;
        
        if (newCy >= 0 && newCy < buffer.size()) {
            cy = newCy;
            cx = min(newCx, (int)buffer[cy].length());
            
            if (voice) voice->Speak(L"cursor moved", SPF_ASYNC, NULL);
        }
    }
};

UniversalEditor editor;

LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch(msg) {
        case WM_CREATE: editor.Init(hwnd); SetTimer(hwnd, 1, 16, NULL); return 0;
        case WM_TIMER: editor.Render(); return 0;
        case WM_CHAR: editor.OnChar((wchar_t)wParam); return 0;
        case WM_KEYDOWN: editor.OnKey(wParam); return 0;
        case WM_SIZE: glViewport(0, 0, LOWORD(lParam), HIWORD(lParam)); return 0;
        case WM_TOUCH: {
            UINT numInputs = LOWORD(wParam);
            TOUCHINPUT* ti = new TOUCHINPUT[numInputs];
            if (GetTouchInputInfo((HTOUCHINPUT)lParam, numInputs, ti, sizeof(TOUCHINPUT))) {
                for (UINT i = 0; i < numInputs; i++) {
                    POINT pt = {ti[i].x / 100, ti[i].y / 100};
                    ScreenToClient(hwnd, &pt);
                    editor.OnTouch(pt.x, pt.y);
                }
            }
            delete[] ti;
            CloseTouchInputHandle((HTOUCHINPUT)lParam);
            return 0;
        }
        case WM_LBUTTONDOWN: 
            editor.OnTouch(LOWORD(lParam), HIWORD(lParam));
            return 0;
        case WM_DESTROY: PostQuitMessage(0); return 0;
    }
    return DefWindowProc(hwnd, msg, wParam, lParam);
}

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE, LPSTR, int nCmdShow) {
    WNDCLASS wc = {0, WndProc, 0, 0, hInstance, 0, LoadCursor(0, IDC_IBEAM), 0, 0, L"UniversalEditor"};
    RegisterClass(&wc);
    
    HWND hwnd = CreateWindow(L"UniversalEditor", L"Universal Text Editor", 
                            WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_THICKFRAME | WS_MINIMIZEBOX | WS_MAXIMIZEBOX,
                            100, 100, 900, 700, 0, 0, hInstance, 0);
    ShowWindow(hwnd, nCmdShow);
    
    MSG msg;
    while(GetMessage(&msg, 0, 0, 0)) {
        TranslateMessage(&msg);
        DispatchMessage(&msg);
    }
    return 0;
}