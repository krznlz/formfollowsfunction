const HtmlWebpackPlugin = require('html-webpack-plugin')

function createPages(template, filename, chunks) {
  return new HtmlWebpackPlugin({
    template: template,
    filename: filename,
    chunks: chunks
  })
}

const { services } = require('../src/pages/catalogue.json')
const htmlPages = [
  ...['services', ...services.map(item => item.id)].map(page =>
    new HtmlWebpackPlugin({
      template: './src/pages/services.js',
      filename: page + '.html',
      chunks: ['services'],
      page
    })
  ),
  createPages('./src/index.html', './index.html', ['index']),
  createPages('./src/team.html', './team.html', ['team']),
  createPages('./src/architect.html', './architect.html', ['architect']),
  createPages('./src/pages/brief.html', './brief.html', ['brief'])
]

module.exports = htmlPages
