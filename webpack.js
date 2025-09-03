const { SyncHook } = require('tapable');
const path = require('path');
const fs = require('fs');

// 考虑操作系统的兼容性，把路径的"\"都换成"/"
function toUnixPath(filepath) {
    return filepath.replace(/\\/g, '/');
}

const baseDir = toUnixPath(process.cwd())

class Compiler {
    constructor(webpackOptions) {
        this.options = webpackOptions;
        this.hooks = {
           run: new SyncHook(),
           done: new SyncHook(),
        };
    }
    compile(callback) {
        // 编译过程：每次编译会产生一个新的Compilation,代表每次的编译结果
        let compilation = new Compilation(this.options);
        compilation.build(callback); // 执行compilation的build方法进行编译，编译完成后执行回调
    }
    /**
     * 4. 执行Compiler对象的run方法，开始执行编译
     */
    run() {
        this.hooks.run.call(); // 编译前触发run钩子执行，表示开始编译
        const onCompiled = () => {
            this.hooks.done.call(); // 编译完成后触发done钩子执行
        };
        this.compile(onCompiled); // 编译过程
    }
}
class Compilation {
    constructor(webpackOptions) {
        this.options = webpackOptions;
        this.modules = []; // 本次编译所有生成出来的模块
        this.chunks = []; // 本次编译产出的所有代码块
        this.assets = []; // 本次编译产出的所有资源文件
        this.fileDenpendencies = []; // 本次打包涉及到的文件
    }
    buildModule(name, modulePath) {
        /**
         * 6.2.1. 读取模块内容，获取源码
         */
        let sourceCode = fs.readFileSync(modulePath, 'utf-8');
        let moduleId = path.posix.relative(baseDir, modulePath);
        /**
         * 6.2.2. 创建模块对象
         */
        let module = {
            id: moduleId,
            names: [name],
            dependencies: [],
            _source: "",
        };
        /**
         * 6.2.3. 获取loader，对源代码进行翻译和替换
         */
        let loaders = [];
        let { rules = [] } = this.options.module;
        rules.forEach(rule => {
            let { test } = rule;
            // 如果模块路径能匹配上,就把对应loader添加到loaders数组中
            if (modulePath.match(test)) {
                loaders.push(...rule.use);
            }
        });
        // 从右向左运行loader
        loaders.reduceRight((code, loader) => {
            return loader(code);
        }, sourceCode);
        return module;
    }
    build(callback) {
        // 开始执行编译
        /**
         * 5. 根据配置文件中的entry找到所有的入口
         */
        let entry = {};
        // 如果是单入口
        if (typeof this.options.entry === 'string') {
            entry.main = this.options.entry;
        } else {
            entry = this.options.entry;
        }
        /**
         * 6. 从入口文件出发，调用配置的loader规则
         */
        for (let entryName in entry) {
            let entryPath = path.posix(baseDir, entry[entryName]); // 为了解决不同操作系统的路径分隔符
            /**
             * 6.1. 把入口文件的绝对路径添加到fileDenpendencies中，记录本次编译依赖的模块
             */
            this.fileDenpendencies.push(entryPath);
            /**
             * 6.2. 得到入口文件的`module`对象
             */
            let entryModule = this.buildModule(entryName, entryPath);
            /**
             * 6.3. 将module对象push进this.modules中
             */
            this.modules.push(entryModule);
        }
        // 编译完执行回调
        callback();
    }
}
/**
 * 1.搭建结构，读取配置参数，这里的配置参数就是webpack.config.js里定义的对象
 */
function webpack(webpackOptions) {
    /**
     * 2. 用配置参数初始化compiler对象
     */
    const compiler = new Compiler(webpackOptions);
    /**
     * 3. 挂载配置文件中的plugin
     */
    const { plugins } = webpackOptions;
    for (const plugin of plugins) {
        plugin.apply(compiler);
    }
    return compiler;
}

class WebpackRunPlugin {
    apply(compiler) {
        compiler.hooks.run.tap('WebpackRunPlugin', () => {
            console.log('开始编译')
        });
    }
}

class WebpackDonePlugin {
    apply(compiler) {
        compiler.hooks.done.tap('webpackDonePlugin', () => {
            console.log('结束编译')
        });
    }
}

const loader1 = (source) => {
    return source + "//给你的代码加点注释：loader1";
};

const loader2 = (source) => {
    return source + "//给你的代码加点注释：loader2";
};
