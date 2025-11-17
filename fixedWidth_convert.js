#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 配置参数 - 可以在这里修改
const CONFIG = {
    WIDTH: 10000,  // 固定宽度（像素）
    OUTPUT_SUFFIX: '_fixedWidth'  // 输出文件后缀
};

console.log(`🖼️  大尺寸 PNG 转换工具 - 宽度${CONFIG.WIDTH}像素，高度自适应`);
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
    
    // 使用配置的宽度
    const width = CONFIG.WIDTH;
    
    // 生成大尺寸PNG（只指定宽度，高度自适应）
    const outputFile = `${baseName}${CONFIG.OUTPUT_SUFFIX}.png`;
    const command = `mmdc -i "${inputFile}" -o "${outputFile}" -w ${width}`;
    
    try {
        console.log(`🎯 生成大尺寸 PNG...`);
        console.log(`📏 宽度: ${width} 像素，高度自适应`);
        execSync(command, { stdio: 'inherit' });
        console.log(`✅ 成功生成: ${outputFile}`);
        console.log(`📁 文件大小: ${(fs.statSync(outputFile).size / 1024).toFixed(1)} KB`);
        return 1;
    } catch (error) {
        console.log(`❌ 生成失败: ${error.message}`);
        return 0;
    }
}

// 主流程
function main() {
    // 检查 mermaid-cli
    if (!checkMermaidCLI()) {
        console.log('❌ 未检测到 mermaid-cli');
        console.log('💡 请先运行: npm install -g @mermaid-js/mermaid-cli');
        process.exit(1);
    }
    
    // 获取命令行参数
    const args = process.argv.slice(2);
    let inputFile = null;
    
    if (args.length > 0) {
        inputFile = args[0];
    }
    
    if (inputFile) {
        // 处理单个文件
        if (!fs.existsSync(inputFile)) {
            console.log(`❌ 文件不存在: ${inputFile}`);
            process.exit(1);
        }
        convertFile(inputFile);
    } else {
        // 批量处理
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
        
        console.log('\n🎉 大尺寸转换完成！');
        console.log(`📊 总计: ${totalFiles} 个文件，${totalSuccess} 个文件转换成功`);
        console.log('\n📁 生成的文件都在当前目录中');
        console.log(`💡 所有文件都生成了${CONFIG.WIDTH}像素宽度的高清PNG版本`);
    }
}

// 运行主流程
main(); 