'use strict';

var TranslationModel = require('../../../models/translation.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    TranslationModel.getTranslations(req.query.page, function (err, result) {
      res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
    });
  });

};
