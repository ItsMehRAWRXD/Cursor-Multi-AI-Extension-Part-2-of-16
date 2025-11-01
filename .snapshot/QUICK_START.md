# Quick Start Guide

## 1. Start the Server

```bash
START_SERVER.bat
```

Server runs on **http://localhost:3003**

## 2. Test Connection

```bash
TEST_CONNECTION.bat
```

## 3. Install Extension

### For VS Code/Cursor:
```bash
INSTALL_EXTENSION.bat
```

Then in VS Code/Cursor:
```bash
code --install-extension cursor-multi-ai-1.0.0.vsix
```

### For Private IDE:
```bash
cd amazonq-private-ide-extension
INSTALL.bat
```

## 4. Configure AWS Credentials

Set environment variables:
```bash
set AWS_ACCESS_KEY_ID=your_key
set AWS_SECRET_ACCESS_KEY=your_secret
set AWS_REGION=us-east-1
```

Or configure AWS CLI:
```bash
aws configure
```

## 5. Use the Extension

### Keyboard Shortcuts:
- `Ctrl+Shift+Q` - Ask Amazon Q
- `Ctrl+Shift+E` - Explain selected code
- `Ctrl+Shift+I` - Ask any AI
- `Ctrl+Shift+A` - Ask all AIs

### Context Menu:
1. Select code
2. Right-click
3. Choose AI action

### Commands:
- Open Command Palette (`Ctrl+Shift+P`)
- Type "Amazon Q" or "Multi-AI"
- Select command

## Architecture

```
Extension (IDE) → Server (Port 3003) → AI Services
                                        ├── Amazon Q (AWS Bedrock)
                                        ├── Claude (Anthropic)
                                        ├── ChatGPT (OpenAI)
                                        ├── Gemini (Google)
                                        └── Kimi (Moonshot)
```

## Troubleshooting

### Server not responding:
```bash
netstat -ano | findstr :3003
```

### AWS connection failed:
```bash
aws bedrock list-foundation-models --region us-east-1
```

### Extension not loading:
- Check Output panel → "Amazon Q"
- Reload window (`Ctrl+R`)
- Check extension logs

## API Endpoints

- `GET /health` - Server health
- `GET /services` - Available services
- `POST /chat/amazonq` - Query Amazon Q
- `POST /chat/claude` - Query Claude
- `POST /chat/chatgpt` - Query ChatGPT
- `POST /chat/gemini` - Query Gemini
- `POST /chat/kimi` - Query Kimi
- `POST /chat/all` - Query all services

## Configuration Files

- `server-config.json` - Server settings
- `extension.json` - Extension manifest
- `.env` - Environment variables (create if needed)

## Next Steps

1. Set API keys for additional services
2. Customize extension settings
3. Explore all commands
4. Review architecture documentation
