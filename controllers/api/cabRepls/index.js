'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var cabEnquModel = require('../../../models/cabEnqu.js');
var cabReplModel = require('../../../models/cabRepl.js');
var cabDepoModel = require('../../../models/cabDepo.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabDepoModel.overdue(req.query.userName, null, function(err, result){
          cabReplModel.getcabReplCount(req.query.userName, req.query.serv, req.query.depaPort, req.query.destPort, req.query.carr,
            req.query.cabSt, function(err, resultCount) {
              if (!err) {
                cabReplModel.getcabRepls(req.query.rowCount, req.query.pageIndex, req.query.userName, req.query.serv,
                  req.query.depaPort, req.query.destPort, req.query.carr, req.query.cabSt, function (err, result) {
                    res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                      ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
                  });
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
        })
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //详情
  router.get('/:cabRepl/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabDepoModel.overdue(req.query.userName, null, function(err, result){
          if(req.query.repl){
            cabReplModel.getCabReplR(req.params.cabRepl, function(err, result) {
              if (result.length > 0) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + JSON.stringify(result[0]) + '}');
              }
              else {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":[]}');
              }
            });
          }
          else {
            cabReplModel.getCabRepl(req.query.userName, req.params.cabRepl, function(err, result) {
              if (result.length > 0) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + JSON.stringify(result[0]) + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
        })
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
        cabReplModel.newCabRepl(req.body.cabEnqu, req.body.repl, req.body.trans, req.body.voyage, req.body.sailTime,
          req.body.lastShutTime, req.body.cabAddr, req.body.lastCabTime, req.body.delayhours, function(err, result) {
            if (result.affectedRows) {
              cabReplModel.getCabReplLite(result.insertId, function(err, resCab){
                cabReplModel.addCabDepoDet(resCab[0].repler, resCab[0].replComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1,
                  parseInt(resCab[0].curr), 0 - parseFloat(resCab[0].depo), '供舱保函押金');
              });
              res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + result.insertId + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        /*cabEnquModel.getCabEnquLite(req.body.cabEnqu, function(err, resEnqu){
          if (resEnqu.length > 0){
            cabDepoModel.getcabResidual(req.body.userName, null, function(err,resResi){
              var tmp = resResi[0].residual;
              if (resEnqu[0].curr == 2) {
                tmp = resResi[0].resiUsd
              }
              if(parseFloat(resEnqu[0].depo) <= tmp){

              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
              }
            })
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });*/
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:cabRepl/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        cabReplModel.checkUser(req.body.userName, req.params.cabRepl, function(err, resMsg) {
          if (resMsg.length > 0) {
            if (req.body.upFile){
              if (resMsg[0].repler == resMsg[0].user || (resMsg[0].comp == resMsg[0].ucomp && resMsg[0].comp > 0)){
                var cabFile = path.join(__dirname, '../../../public/cabRepl/') + req.params.cabRepl + path.extname(req.files.enquFile.name);
                fs.rename(req.files.enquFile.path, cabFile, function(err) {
                  cabFile = '/cabRepl/' + req.params.cabRepl + path.extname(req.files.enquFile.name);
                  cabReplModel.cabReplFile(req.params.cabRepl, cabFile, function(err, result) {
                    if (result.affectedRows) {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + req.params.cabRepl + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  });
                });
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            }
            else if (req.body.chgStat){
              if (resMsg[0].enquer == resMsg[0].user || (resMsg[0].ecomp == resMsg[0].ucomp && resMsg[0].comp > 0)){
                cabReplModel.getCabReplLite(req.params.cabRepl, function(err, resEnqu){
                  if (resEnqu.length > 0){
                    if (req.body.stat == 30) {
                      cabReplModel.chgStat30(req.params.cabRepl, resEnqu[0].cabEnqu, function(err, result){
                        if (result.affectedRows) {
                          cabReplModel.addCabDepoDetRepl(resEnqu[0].cabEnqu, null, 2, resEnqu[0].depo, function(err, result){
                            cabReplModel.chgStat50(resEnqu[0].cabEnqu, function(err, result){
                              if(!err) {
                                res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + req.params.cabRepl + '}');
                              }
                              else {
                                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                              }
                            })
                          })
                        }
                        else {
                          res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                        }
                      })
                    }
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                })
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            }
            else if (req.body.checkFin) {
              cabReplModel.getCabReplLite(req.params.cabRepl, function(err, resCab){
                cabReplModel.checkFin(req.params.cabRepl, req.body.replChkFin, req.body.replChkFinDet, function(err, result){
                  if (result.affectedRows){
                    if (resCab[0].enquChkFin == 1 && req.body.replChkFin == 1){
                      cabReplModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, parseInt(resCab[0].curr),
                        parseFloat(resCab[0].depo), '求舱保函完成，押金退还');
                      cabReplModel.addCabDepoDet(resCab[0].repler, resCab[0].replComp, resCab[0].cabEnqu, resCab[0].cabRepl, 2, parseInt(resCab[0].curr),
                        parseFloat(resCab[0].depo), '供舱保函完成，押金退还');
                    }
                    res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + req.params.cabRepl + '}');
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                })
              });
            }
            else if (req.body.isLabe){
              cabReplModel.replCLabe(req.params.cabRepl, req.body.replCLabe, function(err, result){
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"cabRepl\":' + req.params.cabRepl + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              })
            }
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
