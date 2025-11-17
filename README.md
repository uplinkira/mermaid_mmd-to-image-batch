# Mermaid CLI Automation: Multi-Format Conversion Utility

This utility package provides scripts based on `mermaid-cli` to convert Mermaid definition files (`.mmd`) into image formats (PNG, SVG, PDF) for documentation and printing. The core function is stable, high-volume batch processing.

-----

## 🎯 Core Functionality

The following scripts automate the conversion process, addressing different output needs:

| Script Name | Purpose | Output Formats | Sizing Strategy | Development Status |
| :--- | :--- | :--- | :--- | :--- |
| `advanced_convert.js` | Single File Conversion | PNG, SVG, PDF | Fixed Dimensions | Stable / Primary |
| `batch_convert.js` | Folder Batch Processing | PNG, SVG, PDF | Fixed Dimensions | Stable / Primary |
| `smart_convert.js` | Optimal Size Output | PNG | Chart Adaptive | Feature In Progress |
| `fixedWidth_convert.js` | High-Resolution Output (3000px) | PNG | Fixed 3000px Width | Feature In Progress |
| Format Support | File Compatibility | Input: `.mmd`, `.txt`; Output: `PNG`, `SVG`, `PDF` | - | Stable |
| Environment Optimization | PNG Success Rate Improvement | - | - | Stable |

-----

## 🛠️ User Guide: Setup and Execution

### 1\. Environment Setup

Ensure Node.js (version $\ge$ 16) is installed.

  * Install Dependencies:
    ```bash
    npm install
    # Installs mermaid-cli and dependencies
    ```
  * Verify Installation:
    ```bash
    node --version
    mmdc --version
    ```

### 2\. Terminal Environment Selection (PNG Stability)

For maximum PNG format conversion success, use these terminals:

| Success Rate | Terminal Environment | Applicable Users | Advantage |
| :--- | :--- | :--- | :--- | :--- |
| 95% | PowerShell | Windows | Native, full permissions |
| 90% | WSL (Windows Subsystem for Linux) | Cross-Platform | Linux-like experience |
| 80% | Git Bash | Cross-Platform | General use |

### 3\. Execution

Scripts support single file or automatic batch processing of the `mmd_files/` directory.

#### 🔹 Single File Conversion (Primary Method)

| Script | Description | Command Line Example |
| :--- | :--- | :--- |
| `advanced_convert.js` | Converts a single file to PNG, SVG, and PDF formats. | `node advanced_convert.js -i my_flowchart.mmd` |
| `smart_convert.js` | (In Progress) Analyzes chart complexity for optimal PNG size. | `node smart_convert.js my_flowchart.mmd` |
| `fixedWidth_convert.js` | (In Progress) Generates a 3000px width PNG. | `npm run fixedWidth my_flowchart.mmd` |

#### 🔹 Batch Processing (Primary Method)

Scripts process all `.mmd` files in `mmd_files/`.

| Script | Description | Command Line Example |
| :--- | :--- | :--- |
| `batch_convert.js` | Batch converts all files to PNG, SVG, and PDF formats. | `node batch_convert.js` |
| `smart_convert.js` | (In Progress) Batch intelligent conversion (optimal size). | `npm run smart` |

-----

## 📁 Repository Structure

```
mermaid-mmd-to-image-batch/
├── advanced_convert.js      # Main conversion script (multi-format)
├── batch_convert.js         # Batch conversion script
├── smart_convert.js         # Adaptive sizing script
├── fixedWidth_convert.js    # 3000px width script
├── mmd_files/               # Directory for .mmd files
├── puppeteer-config.json    # PNG error fix configuration
└── package.json             # Project dependency configuration
```

-----

## ⚠️ Troubleshooting: PNG Generation Failure

Symptom: PNG conversion fails; SVG and PDF work. This is caused by `Puppeteer` (PNG dependency) sandboxing or permission limits in Windows environments.

Solutions:

1.  Preferred: Run the command in the PowerShell terminal.
2.  General: `puppeteer-config.json` is included for automatic configuration optimization (`--no-sandbox`, etc.).
3.  Alternative: Use WSL or Git Bash terminals.

-----

## 🔧 Advanced Features

### 1\. Manual `mermaid-cli` Usage

```bash
# Basic conversion
mmdc -i input.mmd -o output.png

# Specify dimensions and transparent background
mmdc -i input.mmd -o output.png -w 1200 -b transparent
```

### 2\. Custom Configuration

Modify the `CONFIG` object in scripts like `fixedWidth_convert.js` to adjust dimensions or output suffix.

```javascript
// fixedWidth_convert.js example
const CONFIG = {
    WIDTH: 3000,  // Modify width
    OUTPUT_SUFFIX: '_fixedWidth' 
};
```