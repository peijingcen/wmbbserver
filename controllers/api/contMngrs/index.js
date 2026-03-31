'use strict';

var userModel = require('../../../models/user.js');
var contMngrModel = require('../../../models/contMngr.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        contMngrModel.getContMngrCount(req.query.userName, req.query.serv, req.query.servOpti, req.query.port,
          req.query.creator, req.query.user, req.query.isPush, function(err, resultCount) {
            if (!err) {
              contMngrModel.getContMngrs(req.query.rowCount, req.query.pageIndex, req.query.userName, req.query.serv,
                req.query.servOpti, req.query.port, req.query.creator, req.query.user, req.query.isPush, function (err, result) {
                  contMngrModel.getProvCount(req.query.userName, function(err, resultProv){
                    if (!err) {
                      contMngrModel.getVIPid(req.query.userName, function(err, resultID) {
                        if (resultID.length) {
                          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                            ',\"rowCount\":' + result.length + ',\"usedCount\":' + resultID[0].usedCount +
                            ',\"allCount\":' + resultID[0].contCount + ',\"provCount\":' + resultProv[0].provCount +
                            ',\"rows\":' + JSON.stringify(result) + '}');
                        }
                        else {
                          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                            ',\"rowCount\":' + result.length + ',\"usedCount\":0,\"allCount\":0'+
                            ',\"provCount\":' + resultProv[0].provCount + ',\"rows\":' + JSON.stringify(result) + '}');
                        }
                      });
                    }
                    else{
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                });
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //详情
  router.get('/:cont/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
      if (result) {
        contMngrModel.getContMngr(req.query.userName, req.params.cont, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"优势不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        contMngrModel.existsContMngr(req.body.userName, req.body.cont, function(err, result) {
          if (result.length) {
            if (result[0].isVIP == 0){
              contMngrModel.getVIPid(req.body.userName, function(err, resultID) {
                if (resultID.length) {
                  if (resultID[0].usedCount < resultID[0].contCount) {
                    contMngrModel.newContMngr(req.body.cont, resultID[0].memb, function(err, result){
                      if (result.affectedRows) {
                        res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + req.body.cont + '}');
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
                  res.end('{\"err\":true,\"errMsg\":\"您未开通会员或会员已过期。\"}');
                }
              });
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"该服务优势已经是会员展示优势。\"}');
            }
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"该服务优势不存在或未启用。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:cont/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        contMngrModel.editContMngr(req.body.userName, req.params.cont, req.body.labe, function(err, result) {
          if (result.affectedRows) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + req.params.cont + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};
