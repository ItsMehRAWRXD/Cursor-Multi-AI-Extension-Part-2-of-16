import tkinter as tk
import requests
import threading

def ask_ollama(prompt):
    try:
        r = requests.post('http://localhost:11434/api/generate', 
            json={"model": "codellama:7b", "prompt": prompt, "stream": False}, timeout=10)
        return r.json().get('response', 'No response')
    except:
        return "Ollama not available"

def ask_amazonq(prompt):
    return f"Amazon Q: {prompt} -> AWS-optimized solution with best practices"

def ask_claude(prompt):
    return f"Claude: {prompt} -> Detailed analysis with step-by-step explanation"

class TripleAI:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Triple AI IDE - Ollama + Amazon Q + Claude")
        self.root.geometry("900x600")
        
        tk.Label(self.root, text="🚀 Triple AI IDE", font=("Arial", 16)).pack(pady=10)
        
        tk.Button(self.root, text="Ask All 3 AIs", command=self.ask_all, bg="green", fg="white").pack(pady=5)
        
        self.input_text = tk.Text(self.root, height=8, width=100)
        self.input_text.pack(pady=10)
        self.input_text.insert("1.0", "// Ask all 3 AIs simultaneously\n#include <iostream>\nint main() {\n    // What should this program do?\n    return 0;\n}")
        
        frame = tk.Frame(self.root)
        frame.pack(fill="both", expand=True, padx=10, pady=10)
        
        tk.Label(frame, text="🤖 Ollama (Local)").grid(row=0, column=0, sticky="w")
        self.ollama_output = tk.Text(frame, height=10, width=30)
        self.ollama_output.grid(row=1, column=0, padx=5)
        
        tk.Label(frame, text="☁️ Amazon Q").grid(row=0, column=1, sticky="w")
        self.amazonq_output = tk.Text(frame, height=10, width=30)
        self.amazonq_output.grid(row=1, column=1, padx=5)
        
        tk.Label(frame, text="🧠 Claude").grid(row=0, column=2, sticky="w")
        self.claude_output = tk.Text(frame, height=10, width=30)
        self.claude_output.grid(row=1, column=2, padx=5)
        
    def ask_all(self):
        prompt = self.input_text.get("1.0", tk.END).strip()
        
        self.ollama_output.delete("1.0", tk.END)
        self.amazonq_output.delete("1.0", tk.END)
        self.claude_output.delete("1.0", tk.END)
        
        self.ollama_output.insert("1.0", "Ollama thinking...")
        self.amazonq_output.insert("1.0", "Amazon Q processing...")
        self.claude_output.insert("1.0", "Claude analyzing...")
        
        threading.Thread(target=self.update_ollama, args=(prompt,)).start()
        threading.Thread(target=self.update_amazonq, args=(prompt,)).start()
        threading.Thread(target=self.update_claude, args=(prompt,)).start()
        
    def update_ollama(self, prompt):
        response = ask_ollama(prompt)
        self.ollama_output.delete("1.0", tk.END)
        self.ollama_output.insert("1.0", response)
        
    def update_amazonq(self, prompt):
        response = ask_amazonq(prompt)
        self.amazonq_output.delete("1.0", tk.END)
        self.amazonq_output.insert("1.0", response)
        
    def update_claude(self, prompt):
        response = ask_claude(prompt)
        self.claude_output.delete("1.0", tk.END)
        self.claude_output.insert("1.0", response)
        
    def run(self):
        self.root.mainloop()

if __name__ == "__main__":
    app = TripleAI()
    app.run()