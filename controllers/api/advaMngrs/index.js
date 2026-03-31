//平台优势管理，弃用
'use strict';

var userModel = require('../../../models/user.js');
var advaMngrModel = require('../../../models/advaMngr.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
      if (result) {
        advaMngrModel.getAdvaMngrCount(req.query.userName, req.query.serv, req.query.carr, req.query.depaPort,
          req.query.destPort, req.query.creator, req.query.user, req.query.advaType, req.query.booking,
          req.query.freight, req.query.qing, req.query.shipSpace, req.query.isPush, function(err, resultCount) {
            if (!err) {
              advaMngrModel.getAdvaMngrs(req.query.rowCount, req.query.pageIndex, req.query.userName, req.query.serv,
                req.query.carr, req.query.depaPort, req.query.destPort, req.query.creator, req.query.user,
                req.query.advaType, req.query.booking, req.query.freight, req.query.qing, req.query.shipSpace,
                req.query.isPush, function (err, result) {
                  advaMngrModel.getVIPid(req.query.userName, function(err, resultID) {
                    if (resultID.length) {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                        ',\"rowCount\":' + result.length + ',\"usedCount\":' + resultID[0].usedCount +
                        ',\"allCount\":' + resultID[0].advaCount + ',\"rows\":' + JSON.stringify(result) + '}');
                    }
                    else {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                        ',\"rowCount\":' + result.length + ',\"usedCount\":0,\"allCount\":0,\"rows\":' +
                        JSON.stringify(result) + '}');
                    }
                  });
                });
            }
            else {
              res.end('{"err":true,"errMsg":"操作异常。"}');
            }
          });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  //详情
  router.get('/:adva/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        advaMngrModel.getAdvaMngr(req.query.userName, req.params.adva, function(err, result) {
          if (result.length) {
            res.end('{"err":false,"errMsg":"","adva":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{"err":true,"errMsg":"运价优势不存在。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        advaMngrModel.existsAdvaMngr(req.body.userName, req.body.adva, function(err, result) {
          if (result.length) {
            if (result[0].isVIP == 0){
              advaMngrModel.getVIPid(req.body.userName, function(err, resultID) {
                if (resultID.length) {
                  if (resultID[0].usedCount < resultID[0].advaCount) {
                    advaMngrModel.newAdvaMngr(req.body.adva, resultID[0].memb, function(err, result){
                      if (result.affectedRows) {
                        res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + req.body.adva + '}');
                      }
                      else {
                        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                      }
                    });
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"会员展示数量已到上限。\"}');
                  }
                }
                else {
                  res.end('{"err":true,"errMsg":"您未开通会员或会员已过期。"}');
                }
              });
            }
            else {
              res.end('{"err":true,"errMsg":"该运价优势已经是会员展示优势。"}');
            }
          }
          else {
            res.end('{"err":true,"errMsg":"该运价优势不存在或未启用。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  //修改
  router.put('/:adva/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        advaMngrModel.editAdvaMngr(req.body.userName, req.params.adva, req.body.labe, req.body.booking, req.body.freight,
          req.body.qing, req.body.shipSpace, function(err, result) {
            if (result.affectedRows) {
              res.end('{"err":false,"errMsg":"","adva":' + req.params.adva + '}');
            }
            else {
              res.end('{"err":true,"errMsg":"操作异常。"}');
            }
          });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};
