'use strict';

var ExpertsModel = require('../../../models/experts.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    ExpertsModel.getExpertsCount(function(err, resultCount) {
      if (!err) {
        ExpertsModel.getExpertss(req.query.rowCount, req.query.pageIndex, function(err, result) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
            ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
      }
    });
  });

  //详情
  router.get('/:experts/', function(req, res) {
    ExpertsModel.getExperts(req.params.experts, function(err, result) {
      if (result.length) {
        res.end('{\"err\":false,\"errMsg\":\"\",\"experts\":' + JSON.stringify(result[0]) + '}');
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"推荐不存在。\"}');
      }
    });
  });

//列表
  router.get('/Adva/List/', function(req, res) {
    ExpertsModel.getAdvaCount(req.query.user, req.query.advaType,  function(err, resultCount) {
      if (!err) {
        ExpertsModel.getAdvas(req.query.rowCount, req.query.pageIndex, req.query.user, req.query.advaType, function (err, result) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
            ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
      }
    });
  });

  router.get('/Cont/List/', function(req, res) {
    ExpertsModel.getContCount(req.query.user,  function(err, resultCount) {
      if (!err) {
        ExpertsModel.getConts(req.query.rowCount, req.query.pageIndex, req.query.user, function (err, result) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
            ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
      }
    });
  });

  //公司详情
  router.get('/comp/:comp/', function(req, res) {
    ExpertsModel.getComp(req.params.comp, function(err, result) {
      if (result.length) {
        res.end('{\"err\":false,\"errMsg\":\"\",\"comp\":' + JSON.stringify(result[0]) + '}');
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"公司信息不存在。\"}');
      }
    });
  });


};