const path = require('path');
const { WebpackRunPlugin, WebpackDonePlugin } = require('./webpack');

module.exports = {
    mode: "development",
    entry: './src/index.js',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: "[name].js"
    },
    devtool: 'source-map',
    plugins: [new WebpackRunPlugin(), new WebpackDonePlugin()],
}