#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔄 Mermaid 批量转换工具');
console.log('='.repeat(40));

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

// 检查 mermaid-cli
function checkMermaidCLI() {
    try {
        execSync('mmdc --version', { stdio: 'pipe' });
        return true;
    } catch (error) {
        return false;
    }
}

// 转换单个文件
function convertFile(inputFile) {
    const baseName = path.basename(inputFile, path.extname(inputFile));
    console.log(`\n🔄 处理文件: ${inputFile}`);
    
    // 智能尺寸配置 - 使用Puppeteer配置文件优化PNG生成
    const configs = [
        {
            name: '小尺寸 PNG (网页)',
            command: `mmdc -i "${inputFile}" -o "${baseName}_small.png" -w 800 -H 600 -p puppeteer-config.json`
        },
        {
            name: '中等尺寸 PNG (文档)',
            command: `mmdc -i "${inputFile}" -o "${baseName}_medium.png" -w 1200 -H 900 -p puppeteer-config.json`
        },
        {
            name: '大尺寸 PNG (高清)',
            command: `mmdc -i "${inputFile}" -o "${baseName}_large.png" -w 1920 -H 1440 -p puppeteer-config.json`
        },
        {
            name: '超大尺寸 PNG (打印)',
            command: `mmdc -i "${inputFile}" -o "${baseName}_xlarge.png" -w 2400 -H 1800 -p puppeteer-config.json`
        },
        {
            name: 'SVG 格式 (矢量)',
            command: `mmdc -i "${inputFile}" -o "${baseName}.svg"`
        },
        {
            name: 'PDF 格式 (文档)',
            command: `mmdc -i "${inputFile}" -o "${baseName}.pdf"`
        }
    ];
    
    let successCount = 0;
    
    configs.forEach((config, index) => {
        try {
            console.log(`  [${index + 1}/${configs.length}] 生成 ${config.name}...`);
            execSync(config.command, { stdio: 'inherit' });
            console.log(`  ✅ ${config.name} 生成成功`);
            successCount++;
        } catch (error) {
            console.log(`  ❌ ${config.name} 生成失败: ${error.message}`);
            // 显示更详细的错误信息
            if (error.stderr) {
                console.log(`    错误详情: ${error.stderr.toString()}`);
            }
        }
    });
    
    console.log(`  📊 成功生成 ${successCount}/${configs.length} 个文件`);
    return successCount;
}

// 主流程
function main() {
    // 检查 mermaid-cli
    if (!checkMermaidCLI()) {
        console.log('❌ 未检测到 mermaid-cli');
        console.log('💡 请先运行: npm install -g @mermaid-js/mermaid-cli');
        process.exit(1);
    }
    
    // 获取所有文件
    const mmdFiles = getAllMmdFiles();
    
    if (mmdFiles.length === 0) {
        console.log('❌ 在 mmd_files 文件夹中未找到任何 .mmd 文件');
        console.log('💡 请将你的 .mmd 文件放入 mmd_files 文件夹中');
        process.exit(1);
    }
    
    console.log(`📁 找到 ${mmdFiles.length} 个文件:`);
    mmdFiles.forEach(file => console.log(`   - ${file}`));
    
    // 批量转换
    let totalSuccess = 0;
    let totalFiles = mmdFiles.length;
    
    mmdFiles.forEach((file, index) => {
        console.log(`\n[${index + 1}/${totalFiles}] 处理文件: ${path.basename(file)}`);
        const successCount = convertFile(file);
        totalSuccess += successCount;
    });
    
    console.log('\n🎉 批量转换完成！');
    console.log(`📊 总计: ${totalFiles} 个文件，${totalSuccess} 个文件转换成功`);
    console.log('\n📁 生成的文件都在当前目录中');
}

// 运行主流程
main(); 