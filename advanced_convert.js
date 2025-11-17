const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🎨 Free Mermaid Converter - 支持大小调整和多种格式');
console.log('='.repeat(60));

// 获取所有 .mmd 文件
function getAllMmdFiles(directory = 'mmd_files') {
    const mmdFiles = [];
    
    if (fs.existsSync(directory)) {
        const files = fs.readdirSync(directory);
        files.forEach(file => {
            if (file.endsWith('.mmd') || file.endsWith('.txt')) {
                mmdFiles.push(path.join(directory, file));
            }
        });
    }
    
    return mmdFiles;
}

// 读取 Mermaid 代码的函数
function readMermaidCode(inputFile = null) {
    let mermaidCode = '';
    
    // 如果没有指定输入文件，尝试查找常见的文件名
    if (!inputFile) {
        const possibleFiles = [
            'flowchart.mmd',
            'mermaid.mmd', 
            'diagram.mmd',
            'chart.mmd',
            'flowchart.txt',
            'mermaid.txt'
        ];
        
        for (const file of possibleFiles) {
            if (fs.existsSync(file)) {
                inputFile = file;
                console.log(`📁 找到输入文件: ${file}`);
                break;
            }
        }
    }
    
    // 如果找到了输入文件，读取内容
    if (inputFile && fs.existsSync(inputFile)) {
        try {
            mermaidCode = fs.readFileSync(inputFile, 'utf8');
            console.log(`✅ 成功读取文件: ${inputFile}`);
            console.log(`📊 文件大小: ${(mermaidCode.length / 1024).toFixed(2)} KB`);
        } catch (error) {
            console.log(`❌ 读取文件失败: ${inputFile} - ${error.message}`);
            process.exit(1);
        }
    } else {
        console.log('❌ 未找到输入文件');
        console.log('💡 请指定一个 .mmd 文件或使用批量处理模式');
        process.exit(1);
    }
    
    return mermaidCode;
}

// 获取命令行参数
const args = process.argv.slice(2);
let inputFile = null;
let batchMode = false;

// 解析命令行参数
for (let i = 0; i < args.length; i++) {
    if (args[i] === '-i' || args[i] === '--input') {
        inputFile = args[i + 1];
        i++;
    } else if (args[i].startsWith('-i=') || args[i].startsWith('--input=')) {
        inputFile = args[i].split('=')[1];
    } else if (args[i] === '-b' || args[i] === '--batch') {
        batchMode = true;
    } else if (args[i] === '--batch-mode') {
        batchMode = true;
    } else if (!args[i].startsWith('-')) {
        // 如果没有参数标识，第一个非参数值作为输入文件
        inputFile = args[i];
    }
}

// 批量处理模式
if (batchMode) {
    console.log('🔄 启动批量处理模式...');
    const mmdFiles = getAllMmdFiles();
    
    if (mmdFiles.length === 0) {
        console.log('❌ 在 mmd_files 文件夹中未找到任何 .mmd 文件');
        console.log('💡 请将你的 .mmd 文件放入 mmd_files 文件夹中');
        process.exit(1);
    }
    
    console.log(`📁 找到 ${mmdFiles.length} 个文件:`);
    mmdFiles.forEach(file => console.log(`   - ${file}`));
    
    // 处理每个文件
    mmdFiles.forEach((file, index) => {
        console.log(`\n🔄 处理文件 [${index + 1}/${mmdFiles.length}]: ${file}`);
        processSingleFile(file);
    });
    
    console.log('\n🎉 批量处理完成！');
    process.exit(0);
}

// 处理单个文件
function processSingleFile(inputFile) {
    // 读取 Mermaid 代码
    const mermaidCode = readMermaidCode(inputFile);
    
    // 获取文件名（不含扩展名）
    const baseName = path.basename(inputFile, path.extname(inputFile));
    
    // 创建临时 Mermaid 文件
    const tempFile = `${baseName}_temp.mmd`;
    fs.writeFileSync(tempFile, mermaidCode, 'utf8');
    console.log(`✅ 已创建临时文件: ${tempFile}`);
    
    // 智能尺寸配置 - 根据内容复杂度自动调整
    const configs = [
        {
            name: '小尺寸 PNG (适合网页)',
            command: `mmdc -i ${tempFile} -o ${baseName}_small.png -w 800 -H 600 -s 300`,
            description: '800x600, 300dpi, 适合网页嵌入'
        },
        {
            name: '中等尺寸 PNG (适合文档)',
            command: `mmdc -i ${tempFile} -o ${baseName}_medium.png -w 1200 -H 900 -s 300`,
            description: '1200x900, 300dpi, 适合文档使用'
        },
        {
            name: '大尺寸 PNG (高清显示)',
            command: `mmdc -i ${tempFile} -o ${baseName}_large.png -w 1920 -H 1440 -s 300`,
            description: '1920x1440, 300dpi, 适合高清显示'
        },
        {
            name: '超大尺寸 PNG (打印质量)',
            command: `mmdc -i ${tempFile} -o ${baseName}_xlarge.png -w 2400 -H 1800 -s 300`,
            description: '2400x1800, 300dpi, 适合高质量打印'
        },
        {
            name: 'SVG 格式 (矢量)',
            command: `mmdc -i ${tempFile} -o ${baseName}.svg`,
            description: '矢量格式，可无损缩放'
        },
        {
            name: 'PDF 格式 (文档)',
            command: `mmdc -i ${tempFile} -o ${baseName}.pdf`,
            description: '适合打印和文档'
        }
    ];
    
    // 检查是否安装了 mermaid-cli
    function checkMermaidCLI() {
        try {
            execSync('mmdc --version', { stdio: 'pipe' });
            return true;
        } catch (error) {
            return false;
        }
    }
    
    // 安装 mermaid-cli
    function installMermaidCLI() {
        try {
            console.log('正在安装 mermaid-cli...');
            execSync('npm install -g @mermaid-js/mermaid-cli', { stdio: 'inherit' });
            console.log('✅ mermaid-cli 安装成功');
            return true;
        } catch (error) {
            console.log('❌ 安装失败，请手动安装：npm install -g @mermaid-js/mermaid-cli');
            return false;
        }
    }
    
    // 执行转换
    function convertWithConfig(config) {
        try {
            console.log(`\n🔄 正在生成: ${config.name}`);
            console.log(`📝 说明: ${config.description}`);
            execSync(config.command, { stdio: 'inherit' });
            console.log(`✅ 成功生成: ${config.name}`);
            return true;
        } catch (error) {
            console.log(`❌ 生成失败: ${config.name} - ${error.message}`);
            return false;
        }
    }
    
    // 批量转换
    function batchConvert() {
        console.log('\n🚀 开始批量转换...');
        let successCount = 0;
        
        configs.forEach((config, index) => {
            console.log(`\n[${index + 1}/${configs.length}] ${config.name}`);
            if (convertWithConfig(config)) {
                successCount++;
            }
        });
        
        console.log(`\n🎉 批量转换完成！成功: ${successCount}/${configs.length}`);
        
        if (successCount > 0) {
            console.log('\n📁 生成的文件:');
            configs.forEach(config => {
                const outputFile = config.command.split(' -o ')[1];
                console.log(`   - ${outputFile}`);
            });
        }
        
        // 清理临时文件
        try {
            fs.unlinkSync(tempFile);
            console.log(`🗑️  已清理临时文件: ${tempFile}`);
        } catch (error) {
            console.log(`⚠️  清理临时文件失败: ${tempFile}`);
        }
    }
    
    // 主流程
    if (!checkMermaidCLI()) {
        console.log('⚠️  未检测到 mermaid-cli，正在安装...');
        if (!installMermaidCLI()) {
            console.log('\n💡 请手动安装 mermaid-cli：');
            console.log('npm install -g @mermaid-js/mermaid-cli');
            process.exit(1);
        }
    }
    
    batchConvert();
}

// 单文件处理模式
if (inputFile) {
    processSingleFile(inputFile);
} else {
    console.log('❌ 请指定输入文件或使用批量处理模式');
    console.log('💡 使用方法:');
    console.log('  node advanced_convert.js my_file.mmd');
    console.log('  node advanced_convert.js --batch');
    console.log('  npm run convert my_file.mmd');
    console.log('  npm run batch');
    process.exit(1);
} 