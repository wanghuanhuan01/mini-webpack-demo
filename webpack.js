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
        this.fileDenpendencies = []; // 本地打包涉及到的文件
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
