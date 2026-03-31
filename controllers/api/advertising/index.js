'use strict';

var advertisingModel = require('../../../models/advertising.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    advertisingModel.getadvertisingCount( function(err, resultCount) {
      if (!err) {
        advertisingModel.getadvertisings(req.query.rowCount, req.query.pageIndex, function (err, result) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
            ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
      }
    });
  });

};
